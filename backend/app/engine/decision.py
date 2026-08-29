"""Decision engine — maps uncertainty scores to graduated decisions.

Decision levels (configurable thresholds):
  FLOW      → Transaction sufficiently understood
  NARROW    → Reduce transaction scope
  REHEARSE  → Run simulated transaction
  CONFIRM   → Require additional verification
  ESCALATE  → Send to human/security operator
  FREEZE    → Prevent execution
"""

import json
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models.transaction import Transaction
from app.models.agent import Agent
from app.models.risk_assessment import RiskAssessment
from app.models.security_decision import SecurityDecision
from app.config import settings


def determine_decision(uncertainty_score: int) -> str:
    """Map uncertainty score to a decision using configurable thresholds."""
    if uncertainty_score <= settings.threshold_flow:
        return "FLOW"
    elif uncertainty_score <= settings.threshold_narrow:
        return "NARROW"
    elif uncertainty_score <= settings.threshold_rehearse:
        return "REHEARSE"
    elif uncertainty_score <= settings.threshold_confirm:
        return "CONFIRM"
    elif uncertainty_score <= settings.threshold_escalate:
        return "ESCALATE"
    else:
        return "FREEZE"


def build_reasoning(decision: str, assessment: RiskAssessment, agent: Agent, transaction: Transaction) -> dict:
    """Build human-readable reasoning for the decision."""
    contributing = []

    factors = [
        ("Identity", assessment.identity_status, assessment.identity_score, assessment.identity_detail),
        ("Authority", assessment.authority_status, assessment.authority_score, assessment.authority_detail),
        ("Intent", assessment.intent_status, assessment.intent_score, assessment.intent_detail),
        ("Behaviour", assessment.behaviour_status, assessment.behaviour_score, assessment.behaviour_detail),
        ("Counterparty", assessment.counterparty_status, assessment.counterparty_score, assessment.counterparty_detail),
        ("Instruction", assessment.instruction_status, assessment.instruction_score, assessment.instruction_detail),
        ("Context", assessment.context_status, assessment.context_score, assessment.context_detail),
        ("Consequence", assessment.consequence_status, assessment.consequence_score, assessment.consequence_detail),
    ]

    # Find the highest-scoring factors
    sorted_factors = sorted(factors, key=lambda x: x[2], reverse=True)
    top_factors = [f for f in sorted_factors if f[2] > 20]

    for name, status, score, detail in top_factors:
        contributing.append(f"{name}: {status} (score: {score})")

    # Primary reason
    if decision == "FLOW":
        primary = "All security factors within acceptable thresholds. Transaction can proceed autonomously."
    elif decision == "NARROW":
        primary = (
            f"Moderate uncertainty detected (score: {assessment.total_uncertainty}). "
            f"Transaction scope should be reduced. Primary concern: {sorted_factors[0][0]} ({sorted_factors[0][1]})."
        )
    elif decision == "REHEARSE":
        primary = (
            f"Significant uncertainty detected (score: {assessment.total_uncertainty}). "
            f"Simulated execution recommended before proceeding. "
            f"Key factors: {', '.join(f[0] for f in top_factors[:3])}."
        )
    elif decision == "CONFIRM":
        primary = (
            f"High uncertainty (score: {assessment.total_uncertainty}). "
            f"Additional human verification required before execution. "
            f"Critical factors: {', '.join(f[0] for f in top_factors[:3])}."
        )
    elif decision == "ESCALATE":
        primary = (
            f"Very high uncertainty (score: {assessment.total_uncertainty}). "
            f"Escalation to security operator required. "
            f"Multiple risk factors triggered: {', '.join(f[0] for f in top_factors[:4])}."
        )
    else:  # FREEZE
        primary = (
            f"Critical uncertainty level (score: {assessment.total_uncertainty}). "
            f"Transaction frozen — execution blocked regardless of agent credentials. "
            f"Dominant risk factors: {', '.join(f[0] for f in top_factors[:4])}."
        )

    # Recommendation
    recommendations = {
        "FLOW": "No action needed. Transaction will execute autonomously.",
        "NARROW": f"Consider executing ₹{min(transaction.amount, agent.max_single_transaction):,.0f} now and requiring confirmation for the remainder.",
        "REHEARSE": "Run a simulated execution to evaluate consequences and search for safer alternatives.",
        "CONFIRM": "Present transaction details to an authorized reviewer for manual approval.",
        "ESCALATE": "Route to security operations team for investigation before any action.",
        "FREEZE": "Do not execute. Investigate the transaction thoroughly. Agent autonomy should be restricted.",
    }

    return {
        "primary_reason": primary,
        "contributing_factors": json.dumps(contributing),
        "recommendation": recommendations.get(decision, ""),
    }


def make_decision(
    db: Session,
    transaction: Transaction,
    assessment: RiskAssessment,
    agent: Agent,
) -> SecurityDecision:
    """Create a security decision based on the risk assessment."""
    decision_type = determine_decision(assessment.total_uncertainty)
    reasoning = build_reasoning(decision_type, assessment, agent, transaction)

    # Calculate narrowing if applicable
    allowed_amount = None
    requires_confirmation_for = None
    if decision_type == "NARROW":
        allowed_amount = int(min(transaction.amount, agent.max_single_transaction))
        if allowed_amount < transaction.amount:
            requires_confirmation_for = int(transaction.amount - allowed_amount)

    sec_decision = SecurityDecision(
        transaction_id=transaction.id,
        decision=decision_type,
        uncertainty_score=assessment.total_uncertainty,
        autonomy_at_decision=agent.current_autonomy,
        primary_reason=reasoning["primary_reason"],
        contributing_factors=reasoning["contributing_factors"],
        recommendation=reasoning["recommendation"],
        allowed_amount=allowed_amount,
        requires_confirmation_for=requires_confirmation_for,
    )

    db.add(sec_decision)

    # Update transaction
    transaction.decision = decision_type
    transaction.uncertainty_score = assessment.total_uncertainty
    transaction.status = "evaluated"
    transaction.evaluated_at = datetime.now(timezone.utc)
    transaction.decided_at = datetime.now(timezone.utc)

    # Apply narrowing
    if decision_type == "NARROW" and allowed_amount:
        transaction.narrowed_amount = allowed_amount
        transaction.remaining_amount = requires_confirmation_for
        transaction.status = "narrowed"

    # Freeze immediately
    if decision_type == "FREEZE":
        transaction.status = "frozen"

    return sec_decision
