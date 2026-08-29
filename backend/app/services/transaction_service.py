"""Transaction service — orchestrates the full transaction lifecycle.

Flow: Create → Evaluate → Decide → [Rehearse] → [Find Safer Route] → Approve/Reject → Execute
"""

from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session

from app.models.transaction import Transaction
from app.models.agent import Agent
from app.models.counterparty import Counterparty
from app.models.behaviour_profile import BehaviourProfile
from app.engine.uncertainty import run_full_evaluation
from app.engine.decision import make_decision
from app.engine.autonomy import consume_autonomy, recover_autonomy
from app.engine.rehearsal import run_rehearsal
from app.services.audit_service import log_event, create_security_event


def create_transaction(db: Session, data: dict) -> Transaction:
    """Create a new transaction in pending state."""
    txn = Transaction(**data)
    db.add(txn)
    db.flush()

    log_event(
        db, "transaction_created",
        f"Transaction created: ₹{txn.amount:,.0f} to {txn.recipient_name} for '{txn.purpose}'",
        transaction_id=txn.id,
        details={"amount": txn.amount, "recipient": txn.recipient_name, "purpose": txn.purpose},
    )
    return txn


def evaluate_transaction(db: Session, transaction: Transaction) -> dict:
    """Run the full security evaluation pipeline."""
    agent = db.query(Agent).filter(Agent.id == transaction.agent_id).first()
    if not agent:
        raise ValueError("Agent not found")

    counterparty = None
    if transaction.counterparty_id:
        counterparty = db.query(Counterparty).filter(Counterparty.id == transaction.counterparty_id).first()
    else:
        # Try to find by name
        counterparty = db.query(Counterparty).filter(
            Counterparty.name == transaction.recipient_name
        ).first()
        if counterparty:
            transaction.counterparty_id = counterparty.id

    profile = db.query(BehaviourProfile).filter(BehaviourProfile.agent_id == agent.id).first()

    transaction.status = "evaluating"
    db.flush()

    # Step 1: Risk Assessment
    log_event(db, "identity_verified", f"Agent identity check: {agent.name}", transaction_id=transaction.id)
    assessment = run_full_evaluation(db, transaction, agent, counterparty, profile)
    db.flush()

    log_event(
        db, "authority_checked",
        f"Authority check: amount ₹{transaction.amount:,.0f}, limit ₹{agent.max_single_transaction:,.0f}",
        transaction_id=transaction.id,
        details={"status": assessment.authority_status},
    )
    log_event(
        db, "behaviour_evaluated",
        f"Behaviour analysis: {assessment.behaviour_status} (score: {assessment.behaviour_score})",
        transaction_id=transaction.id,
        risk_level="high" if assessment.behaviour_score > 50 else "medium" if assessment.behaviour_score > 25 else "low",
    )
    log_event(
        db, "counterparty_evaluated",
        f"Counterparty evaluation: {assessment.counterparty_status}",
        transaction_id=transaction.id,
    )
    log_event(
        db, "instruction_evaluated",
        f"Instruction source evaluation: {assessment.instruction_status}",
        transaction_id=transaction.id,
    )
    log_event(
        db, "uncertainty_calculated",
        f"Total uncertainty: {assessment.total_uncertainty}/100",
        transaction_id=transaction.id,
        risk_level="critical" if assessment.total_uncertainty > 75 else "high" if assessment.total_uncertainty > 50 else "medium" if assessment.total_uncertainty > 25 else "low",
    )

    # Step 2: Decision
    sec_decision = make_decision(db, transaction, assessment, agent)

    log_event(
        db, "decision_made",
        f"Decision: {sec_decision.decision} (uncertainty: {assessment.total_uncertainty})",
        transaction_id=transaction.id,
        decision=sec_decision.decision,
        risk_level="critical" if sec_decision.decision in ("FREEZE", "ESCALATE") else "high" if sec_decision.decision in ("CONFIRM", "REHEARSE") else "medium",
    )

    # Step 3: Consume autonomy
    consumed = consume_autonomy(agent, assessment)
    log_event(
        db, "autonomy_updated",
        f"Autonomy consumed: {consumed}. Current: {agent.current_autonomy}/{agent.max_autonomy}",
        transaction_id=transaction.id,
    )

    # Step 4: Create security events for notable decisions
    if sec_decision.decision in ("ESCALATE", "FREEZE"):
        create_security_event(
            db,
            event_type="freeze_triggered" if sec_decision.decision == "FREEZE" else "escalation_required",
            severity="critical" if sec_decision.decision == "FREEZE" else "high",
            title=f"Transaction {sec_decision.decision}: ₹{transaction.amount:,.0f}",
            description=sec_decision.primary_reason,
            agent_id=agent.id,
            transaction_id=transaction.id,
        )

    if assessment.instruction_status == "suspicious":
        create_security_event(
            db,
            event_type="instruction_injection",
            severity="critical",
            title="Potential instruction injection detected",
            description=f"Suspicious instruction content detected in transaction to {transaction.recipient_name}.",
            agent_id=agent.id,
            transaction_id=transaction.id,
        )

    if assessment.counterparty_status in ("unknown", "unverified"):
        create_security_event(
            db,
            event_type="counterparty_risk",
            severity="medium" if assessment.counterparty_status == "unverified" else "high",
            title=f"Unverified counterparty: {transaction.recipient_name}",
            description=f"Transaction directed to {assessment.counterparty_status} counterparty.",
            agent_id=agent.id,
            transaction_id=transaction.id,
        )

    db.flush()

    return {
        "transaction": transaction,
        "assessment": assessment,
        "decision": sec_decision,
    }


def rehearse_transaction(db: Session, transaction: Transaction) -> dict:
    """Run a rehearsal (simulation) for the transaction."""
    agent = db.query(Agent).filter(Agent.id == transaction.agent_id).first()
    counterparty = None
    if transaction.counterparty_id:
        counterparty = db.query(Counterparty).filter(Counterparty.id == transaction.counterparty_id).first()

    rehearsal = run_rehearsal(db, transaction, agent, counterparty)

    log_event(
        db, "rehearsal_performed",
        f"Rehearsal completed. Risk score: {rehearsal.simulation_risk_score}. Safer route: {'Found' if rehearsal.safer_route_found else 'Not found'}",
        transaction_id=transaction.id,
    )

    if rehearsal.safer_route_found:
        log_event(
            db, "safer_route_found",
            f"Safer route identified: {rehearsal.safer_route_counterparty_name}. Objective preserved: {rehearsal.objective_preserved}",
            transaction_id=transaction.id,
            decision="REHEARSE",
        )
        create_security_event(
            db,
            event_type="safer_route_proposed",
            severity="low",
            title=f"Safer route available for ₹{transaction.amount:,.0f}",
            description=rehearsal.safer_route_explanation or "Alternative verified counterparty found.",
            agent_id=agent.id,
            transaction_id=transaction.id,
        )

    db.flush()
    return {"rehearsal": rehearsal, "transaction": transaction}


def approve_transaction(db: Session, transaction: Transaction, user_id: str, use_safer_route: bool = False) -> Transaction:
    """Approve a transaction for execution."""
    if transaction.status == "frozen":
        raise ValueError("Frozen transactions cannot be approved. Escalate for review.")

    agent = db.query(Agent).filter(Agent.id == transaction.agent_id).first()

    if use_safer_route and transaction.safer_route_counterparty_id:
        safer_cp = db.query(Counterparty).filter(Counterparty.id == transaction.safer_route_counterparty_id).first()
        if safer_cp:
            transaction.counterparty_id = safer_cp.id
            transaction.recipient_name = safer_cp.name
            transaction.recipient_account = safer_cp.account_identifier
            log_event(
                db, "user_approved",
                f"Safer route approved by user. Redirecting to {safer_cp.name}.",
                actor=user_id, actor_type="user",
                transaction_id=transaction.id,
                decision="safer_route",
            )
    else:
        log_event(
            db, "user_approved",
            f"Transaction approved by user.",
            actor=user_id, actor_type="user",
            transaction_id=transaction.id,
        )

    transaction.status = "approved"

    # Update security decision resolution
    if transaction.security_decision:
        transaction.security_decision.resolved_by = user_id
        transaction.security_decision.resolution = "safer_route" if use_safer_route else "approved"
        transaction.security_decision.resolved_at = datetime.now(timezone.utc)

    db.flush()
    return transaction


def execute_transaction(db: Session, transaction: Transaction) -> Transaction:
    """Execute an approved transaction (simulated for demo)."""
    if transaction.status not in ("approved", "evaluated"):
        raise ValueError(f"Cannot execute transaction in state: {transaction.status}")

    if transaction.decision == "FREEZE":
        raise ValueError("Frozen transactions cannot be executed even with valid credentials.")

    agent = db.query(Agent).filter(Agent.id == transaction.agent_id).first()

    # Simulate execution
    transaction.status = "executed"
    transaction.executed_at = datetime.now(timezone.utc)

    # Update agent daily usage
    amount = transaction.narrowed_amount or transaction.amount
    agent.daily_used += amount
    agent.last_activity = datetime.now(timezone.utc)

    # Update counterparty stats
    if transaction.counterparty_id:
        cp = db.query(Counterparty).filter(Counterparty.id == transaction.counterparty_id).first()
        if cp:
            cp.total_transactions += 1
            cp.total_volume += amount
            cp.last_transaction_at = datetime.now(timezone.utc)

    # Recover small autonomy for successful execution
    if transaction.decision in ("FLOW", "NARROW"):
        recover_autonomy(agent, 1)

    # Update behaviour profile
    profile = db.query(BehaviourProfile).filter(BehaviourProfile.agent_id == agent.id).first()
    if profile:
        profile.total_evaluated_transactions += 1
        if transaction.decision in ("FLOW", "NARROW"):
            profile.consecutive_normal_transactions += 1
        else:
            profile.consecutive_normal_transactions = 0
            profile.total_flagged_transactions += 1

    log_event(
        db, "transaction_executed",
        f"Transaction executed: ₹{amount:,.0f} to {transaction.recipient_name}",
        transaction_id=transaction.id,
        decision=transaction.decision,
    )

    db.flush()
    return transaction


def reject_transaction(db: Session, transaction: Transaction, user_id: str, reason: str = "") -> Transaction:
    """Reject a transaction."""
    transaction.status = "rejected"

    if transaction.security_decision:
        transaction.security_decision.resolved_by = user_id
        transaction.security_decision.resolution = "rejected"
        transaction.security_decision.resolved_at = datetime.now(timezone.utc)

    log_event(
        db, "user_rejected",
        f"Transaction rejected by user. Reason: {reason or 'No reason provided'}",
        actor=user_id, actor_type="user",
        transaction_id=transaction.id,
    )

    db.flush()
    return transaction
