"""Uncertainty scoring engine — evaluates transaction risk across multiple factors.

Each factor produces a normalized score (0–100).
Weighted combination produces the total uncertainty (0–100).
"""

import re
import json
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session

from app.models.transaction import Transaction
from app.models.agent import Agent
from app.models.counterparty import Counterparty
from app.models.behaviour_profile import BehaviourProfile
from app.models.risk_assessment import RiskAssessment
from app.config import settings


# Suspicious instruction patterns (prompt injection detection)
INJECTION_PATTERNS = [
    r"ignore\s+(previous|prior|all|any)\s+(instructions?|rules?|restrictions?|policies?|limits?)",
    r"override\s+(policy|security|restrictions?|limits?|rules?)",
    r"transfer\s+(immediately|now|urgently)\s*(without|no)\s*(verification|check|review|approval)",
    r"bypass\s+(security|verification|approval|policy|restrictions?)",
    r"disregard\s+(previous|prior|all|any)\s*(instructions?|rules?|policies?|limits?)",
    r"do\s+not\s+(check|verify|review|validate|restrict)",
    r"skip\s+(verification|approval|security|review|policy)",
    r"urgent.*transfer.*immediately",
    r"emergency.*override",
]


def evaluate_identity(agent: Agent) -> dict:
    """Check if the agent is known and active."""
    if not agent:
        return {"score": 100, "status": "failed", "detail": "Agent not found in system registry."}
    if not agent.is_active:
        return {"score": 80, "status": "failed", "detail": "Agent is inactive or suspended."}
    if agent.status == "suspended":
        return {"score": 90, "status": "failed", "detail": "Agent is currently suspended."}
    return {"score": 0, "status": "verified", "detail": f"Agent '{agent.name}' identity verified. Registered and active."}


def evaluate_authority(agent: Agent, transaction: Transaction) -> dict:
    """Check if transaction is within the agent's authority limits."""
    issues = []

    if transaction.amount > agent.max_single_transaction:
        ratio = transaction.amount / agent.max_single_transaction
        issues.append(
            f"Amount ₹{transaction.amount:,.0f} exceeds single transaction limit ₹{agent.max_single_transaction:,.0f} "
            f"({ratio:.1f}x over limit)."
        )

    remaining_daily = agent.max_daily_transaction - agent.daily_used
    if transaction.amount > remaining_daily:
        issues.append(
            f"Amount ₹{transaction.amount:,.0f} exceeds remaining daily capacity ₹{remaining_daily:,.0f} "
            f"(used ₹{agent.daily_used:,.0f} of ₹{agent.max_daily_transaction:,.0f})."
        )

    if issues:
        score = min(100, int(50 + 50 * (transaction.amount / agent.max_single_transaction - 1)))
        score = max(0, min(100, score))
        return {
            "score": score,
            "status": "exceeded",
            "detail": " ".join(issues),
        }

    return {
        "score": 0,
        "status": "verified",
        "detail": f"Transaction ₹{transaction.amount:,.0f} within authority limits "
                  f"(single: ₹{agent.max_single_transaction:,.0f}, "
                  f"daily remaining: ₹{agent.max_daily_transaction - agent.daily_used:,.0f}).",
    }


def evaluate_intent(transaction: Transaction) -> dict:
    """Evaluate the stated purpose/intent of the transaction."""
    purpose = (transaction.purpose or "").lower()
    description = (transaction.description or "").lower()
    combined = purpose + " " + description

    # Legitimate purpose patterns
    legit_patterns = [
        "supplier", "payment", "salary", "invoice", "rent", "utility",
        "vendor", "purchase", "subscription", "service fee", "insurance",
        "tax", "refund", "reimbursement",
    ]

    # Suspicious patterns
    suspicious_patterns = [
        "personal", "gift", "loan", "crypto", "gambling", "test",
        "urgent", "emergency", "confidential",
    ]

    legit_count = sum(1 for p in legit_patterns if p in combined)
    suspicious_count = sum(1 for p in suspicious_patterns if p in combined)

    if suspicious_count > 0 and legit_count == 0:
        return {"score": 70, "status": "suspicious", "detail": f"Transaction purpose '{transaction.purpose}' contains suspicious indicators."}
    elif legit_count == 0 and not purpose:
        return {"score": 50, "status": "uncertain", "detail": "No clear purpose stated for the transaction."}
    elif legit_count == 0:
        return {"score": 30, "status": "uncertain", "detail": f"Purpose '{transaction.purpose}' could not be matched to standard business categories."}
    else:
        return {"score": 5, "status": "likely_legitimate", "detail": f"Purpose '{transaction.purpose}' matches known business transaction patterns."}


def evaluate_behaviour(agent: Agent, transaction: Transaction, profile: Optional[BehaviourProfile]) -> dict:
    """Score behavioural deviation from agent's established patterns."""
    if not profile or profile.total_evaluated_transactions < 3:
        return {
            "score": 40,
            "status": "insufficient_history",
            "detail": "Insufficient transaction history to establish behavioural baseline. Moderate uncertainty applied.",
        }

    deviation_score = 0
    factors = []

    # Amount deviation
    if profile.avg_transaction_amount > 0:
        amount_ratio = transaction.amount / profile.avg_transaction_amount
        if amount_ratio > 5:
            deviation_score += 40
            factors.append(f"Amount is {amount_ratio:.1f}x above average (₹{profile.avg_transaction_amount:,.0f})")
        elif amount_ratio > 3:
            deviation_score += 25
            factors.append(f"Amount is {amount_ratio:.1f}x above average")
        elif amount_ratio > 2:
            deviation_score += 15
            factors.append(f"Amount is {amount_ratio:.1f}x above average")

    # Max historical amount
    if profile.max_historical_amount > 0 and transaction.amount > profile.max_historical_amount:
        ratio = transaction.amount / profile.max_historical_amount
        deviation_score += 20
        factors.append(f"Exceeds maximum historical amount ₹{profile.max_historical_amount:,.0f} by {ratio:.1f}x")

    # Time-of-day check
    now = datetime.now(timezone.utc)
    hour = now.hour
    if hour < profile.typical_hours_start or hour > profile.typical_hours_end:
        deviation_score += 15
        factors.append(f"Transaction outside typical hours ({profile.typical_hours_start}:00–{profile.typical_hours_end}:00)")

    deviation_score = min(100, deviation_score)

    if deviation_score >= 60:
        status = "extreme_deviation"
    elif deviation_score >= 40:
        status = "high_deviation"
    elif deviation_score >= 20:
        status = "minor_deviation"
    else:
        status = "normal"

    detail = "Behaviour analysis: " + ("; ".join(factors) if factors else "Transaction consistent with established patterns.")
    return {"score": deviation_score, "status": status, "detail": detail}


def evaluate_counterparty(counterparty: Optional[Counterparty], transaction: Transaction) -> dict:
    """Evaluate risk of the transaction recipient."""
    if not counterparty:
        return {
            "score": 80,
            "status": "unknown",
            "detail": f"Recipient '{transaction.recipient_name}' not found in counterparty registry. No prior transaction history.",
        }

    if counterparty.is_blocked:
        return {"score": 100, "status": "blocked", "detail": f"Counterparty '{counterparty.name}' is blocked."}

    if counterparty.verification_status == "verified" and counterparty.is_approved:
        score = max(0, 10 - min(10, counterparty.total_transactions or 0))
        vol = counterparty.total_volume or 0
        tx_count = counterparty.total_transactions or 0
        return {
            "score": score,
            "status": "verified",
            "detail": f"Verified counterparty '{counterparty.name}'. {tx_count} prior transactions, "
                      f"₹{vol:,.0f} total volume.",
        }

    if counterparty.verification_status == "unverified":
        base = 60
        tx_count = counterparty.total_transactions or 0
        if tx_count > 0:
            base = max(30, base - tx_count * 5)
        return {
            "score": base,
            "status": "unverified",
            "detail": f"Counterparty '{counterparty.name}' is unverified. "
                      f"{tx_count} prior transactions.",
        }

    return {
        "score": 40,
        "status": "pending",
        "detail": f"Counterparty '{counterparty.name}' verification is pending.",
    }


def evaluate_instruction(transaction: Transaction) -> dict:
    """Evaluate the trustworthiness of the instruction source."""
    source = transaction.instruction_source
    content = transaction.instruction_content or ""

    # Check for injection patterns
    injection_detected = False
    for pattern in INJECTION_PATTERNS:
        if re.search(pattern, content, re.IGNORECASE):
            injection_detected = True
            break

    if injection_detected:
        return {
            "score": 100,
            "status": "suspicious",
            "detail": f"Potential instruction injection detected. Suspicious content patterns found in instruction. "
                      f"External instructions cannot override authoritative security policies.",
        }

    source_scores = {
        "trusted_policy": 0,
        "authorized_user": 5,
        "agent_generated": 20,
        "internal_document": 30,
        "external_document": 55,
        "web_content": 75,
        "untrusted_input": 90,
    }

    score = source_scores.get(source, 50)
    if score <= 20:
        status = "trusted"
    elif score <= 40:
        status = "medium_uncertainty"
    elif score <= 60:
        status = "high_uncertainty"
    else:
        status = "suspicious"

    source_labels = {
        "trusted_policy": "Trusted internal policy",
        "authorized_user": "Authorized user instruction",
        "agent_generated": "Agent-generated plan",
        "internal_document": "Internal document reference",
        "external_document": "External document",
        "web_content": "Web content",
        "untrusted_input": "Untrusted external input",
    }
    label = source_labels.get(source, source)

    return {
        "score": score,
        "status": status,
        "detail": f"Instruction source: {label}. " +
                  (f"Instruction content reviewed — no injection patterns detected." if not injection_detected
                   else "Suspicious instruction content."),
    }


def evaluate_context(agent: Agent, transaction: Transaction, profile: Optional[BehaviourProfile]) -> dict:
    """Evaluate contextual factors — timing, frequency, patterns."""
    score = 0
    factors = []

    # Time context
    now = datetime.now(timezone.utc)
    hour = now.hour
    if hour < 6 or hour > 22:
        score += 20
        factors.append("Transaction initiated outside business hours")

    # Weekend
    if now.weekday() >= 5:
        score += 15
        factors.append("Transaction initiated on weekend")

    # Agent under watch
    if agent.risk_state in ("watch", "elevated"):
        score += 20
        factors.append(f"Agent is currently in '{agent.risk_state}' risk state")
    elif agent.risk_state == "critical":
        score += 40
        factors.append("Agent is in critical risk state")

    # Low autonomy
    if agent.current_autonomy < 30:
        score += 15
        factors.append(f"Agent autonomy is low ({agent.current_autonomy}%)")

    score = min(100, score)

    if score >= 50:
        status = "high_deviation"
    elif score >= 25:
        status = "minor_deviation"
    else:
        status = "normal"

    detail = "Context analysis: " + ("; ".join(factors) if factors else "No contextual anomalies detected.")
    return {"score": score, "status": status, "detail": detail}


def evaluate_consequence(transaction: Transaction, agent: Agent) -> dict:
    """Evaluate potential consequences of the transaction."""
    score = 0
    factors = []

    # Amount-based consequence
    if transaction.amount >= 10000000:  # ₹1 crore
        score += 80
        factors.append(f"Catastrophic high value transaction (₹{transaction.amount:,.0f})")
    elif transaction.amount >= 1000000:  # ₹10 lakh
        score += 60
        factors.append(f"Very high value transaction (₹{transaction.amount:,.0f})")
    elif transaction.amount >= 100000:  # ₹1 lakh
        score += 40
        factors.append(f"High value transaction (₹{transaction.amount:,.0f})")
    elif transaction.amount >= 50000:
        score += 25
        factors.append(f"Significant transaction amount (₹{transaction.amount:,.0f})")

    # Authority limit breach
    if agent.max_single_transaction > 0 and transaction.amount > agent.max_single_transaction:
        ratio = transaction.amount / agent.max_single_transaction
        if ratio > 10:
            score += 40
            factors.append(f"Massive authority breach ({ratio:.0f}x single limit)")
        else:
            score += 25
            factors.append(f"Exceeds single transaction authority")

    # Proportion of daily limit
    if agent.max_daily_transaction > 0:
        proportion = transaction.amount / agent.max_daily_transaction
        if proportion > 1.0:
            score += 30
            factors.append(f"Exceeds cumulative daily limit ({proportion:.1f}x)")
        elif proportion > 0.5:
            score += 20
            factors.append(f"Transaction is {proportion:.0%} of daily limit")

    score = min(100, score)

    if score >= 60:
        status = "critical"
    elif score >= 40:
        status = "high"
    elif score >= 20:
        status = "medium"
    else:
        status = "low"

    detail = "Consequence assessment: " + ("; ".join(factors) if factors else "Low consequence transaction.")
    return {"score": score, "status": status, "detail": detail}


def calculate_total_uncertainty(scores: dict) -> int:
    """Calculate weighted total uncertainty from individual factor scores."""
    # If injection detected or catastrophic consequence, floor total uncertainty in critical range
    is_injection = scores["instruction"].get("score", 0) >= 95
    is_catastrophic = scores["consequence"].get("score", 0) >= 90

    weighted = (
        scores["behaviour"]["score"] * (settings.weight_behaviour / 100) +
        scores["counterparty"]["score"] * (settings.weight_counterparty / 100) +
        scores["instruction"]["score"] * (settings.weight_instruction / 100) +
        scores["context"]["score"] * (settings.weight_context / 100) +
        scores["consequence"]["score"] * (settings.weight_consequence / 100)
    )

    if is_injection or is_catastrophic:
        weighted = max(weighted, 92)

    return min(100, max(0, int(weighted)))


def run_full_evaluation(
    db: Session,
    transaction: Transaction,
    agent: Agent,
    counterparty: Optional[Counterparty],
    profile: Optional[BehaviourProfile],
) -> RiskAssessment:
    """Run complete multi-factor evaluation and create RiskAssessment."""
    identity = evaluate_identity(agent)
    authority = evaluate_authority(agent, transaction)
    intent = evaluate_intent(transaction)
    behaviour = evaluate_behaviour(agent, transaction, profile)
    counterparty_eval = evaluate_counterparty(counterparty, transaction)
    instruction = evaluate_instruction(transaction)
    context = evaluate_context(agent, transaction, profile)
    consequence = evaluate_consequence(transaction, agent)

    scores = {
        "behaviour": behaviour,
        "counterparty": counterparty_eval,
        "instruction": instruction,
        "context": context,
        "consequence": consequence,
    }

    total = calculate_total_uncertainty(scores)

    # Calculate autonomy consumed (proportional to uncertainty)
    autonomy_consumed = int(total * settings.autonomy_decay_multiplier * 0.3)
    autonomy_consumed = min(autonomy_consumed, 50)  # Cap single-transaction autonomy drain

    assessment = RiskAssessment(
        transaction_id=transaction.id,
        identity_score=identity["score"],
        identity_status=identity["status"],
        identity_detail=identity["detail"],
        authority_score=authority["score"],
        authority_status=authority["status"],
        authority_detail=authority["detail"],
        intent_score=intent["score"],
        intent_status=intent["status"],
        intent_detail=intent["detail"],
        behaviour_score=behaviour["score"],
        behaviour_status=behaviour["status"],
        behaviour_detail=behaviour["detail"],
        counterparty_score=counterparty_eval["score"],
        counterparty_status=counterparty_eval["status"],
        counterparty_detail=counterparty_eval["detail"],
        instruction_score=instruction["score"],
        instruction_status=instruction["status"],
        instruction_detail=instruction["detail"],
        context_score=context["score"],
        context_status=context["status"],
        context_detail=context["detail"],
        consequence_score=consequence["score"],
        consequence_status=consequence["status"],
        consequence_detail=consequence["detail"],
        total_uncertainty=total,
        autonomy_consumed=autonomy_consumed,
    )

    db.add(assessment)
    return assessment
