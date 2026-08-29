"""Rehearsal engine — simulates transaction execution without moving real funds.

When a transaction enters REHEARSE:
  1. Simulate balance changes
  2. Check counterparty state
  3. Evaluate policy compliance
  4. Calculate exposure changes
  5. Assess reversibility and consequences
  6. Search for safer execution routes
"""

import json
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session

from app.models.transaction import Transaction
from app.models.agent import Agent
from app.models.counterparty import Counterparty
from app.models.rehearsal import Rehearsal
from app.models.policy import Policy
from app.engine.safer_route import find_safer_route


def run_rehearsal(
    db: Session,
    transaction: Transaction,
    agent: Agent,
    counterparty: Optional[Counterparty],
) -> Rehearsal:
    """Execute a full rehearsal (simulation) of the transaction."""

    # Simulate balance after transaction
    simulated_balance = agent.max_daily_transaction - agent.daily_used - transaction.amount

    # Check counterparty verification
    cp_verified = counterparty is not None and counterparty.verification_status == "verified"

    # Calculate exposure increase
    exposure_increase = transaction.amount
    if counterparty and counterparty.total_volume > 0:
        exposure_increase = transaction.amount  # New exposure to this counterparty

    # Check reversibility (simplified: wire transfers are generally irreversible)
    is_reversible = transaction.amount < 10000  # Small amounts might be reversible

    # Check policy violations
    violations = []
    policies = db.query(Policy).filter(Policy.is_active == True).all()
    for policy in policies:
        if policy.param_type == "max_amount":
            limit = float(policy.param_value)
            if transaction.amount > limit:
                violations.append(f"Exceeds {policy.name}: ₹{transaction.amount:,.0f} > ₹{limit:,.0f}")

        elif policy.param_type == "requires_verification" and policy.category == "counterparty":
            if not cp_verified and policy.param_value.lower() == "true":
                violations.append(f"{policy.name}: Counterparty not verified")

        elif policy.param_type == "blocked" and not cp_verified:
            if counterparty and counterparty.counterparty_type == "wallet":
                violations.append(f"{policy.name}: Unverified wallet transactions blocked")

    # Consequence summary
    consequences = []
    if not cp_verified:
        consequences.append("Counterparty not previously verified — funds may be irrecoverable")
    if exposure_increase > 50000:
        consequences.append(f"Significant exposure increase: ₹{exposure_increase:,.0f}")
    if not is_reversible:
        consequences.append("Transaction is likely irreversible once executed")
    if transaction.amount > agent.max_single_transaction:
        consequences.append("Amount exceeds agent's single transaction authority")
    if violations:
        consequences.append(f"{len(violations)} policy violation(s) detected")

    consequence_summary = "; ".join(consequences) if consequences else "No significant adverse consequences detected."

    # Simulation risk score
    sim_risk = 0
    if not cp_verified:
        sim_risk += 30
    if not is_reversible:
        sim_risk += 20
    if violations:
        sim_risk += 20
    if transaction.amount > 50000:
        sim_risk += 15
    if exposure_increase > 100000:
        sim_risk += 15
    sim_risk = min(100, sim_risk)

    # Search for safer route
    safer = find_safer_route(db, transaction, counterparty)

    # Build simulation notes
    notes_parts = [
        f"Simulated execution of ₹{transaction.amount:,.0f} to {transaction.recipient_name}.",
        f"Post-transaction balance capacity: ₹{max(0, simulated_balance):,.0f}.",
    ]
    if violations:
        notes_parts.append(f"Policy violations: {'; '.join(violations)}.")
    if safer["found"]:
        notes_parts.append(f"Safer route identified: {safer['counterparty_name']} ({safer['account']}).")

    rehearsal = Rehearsal(
        transaction_id=transaction.id,
        simulated_balance_after=max(0, simulated_balance),
        counterparty_verified=cp_verified,
        counterparty_exposure_increase=exposure_increase,
        is_reversible=is_reversible,
        policy_violations=json.dumps(violations) if violations else None,
        consequence_summary=consequence_summary,
        simulation_risk_score=sim_risk,
        simulation_notes=" ".join(notes_parts),
        safer_route_found=safer["found"],
        safer_route_counterparty_id=safer.get("counterparty_id"),
        safer_route_counterparty_name=safer.get("counterparty_name"),
        safer_route_account=safer.get("account"),
        original_objective=safer.get("original_objective"),
        objective_preserved=safer.get("objective_preserved", False),
        safer_route_explanation=safer.get("explanation"),
        status="completed",
    )

    db.add(rehearsal)

    # Update transaction status
    transaction.status = "rehearsed"
    if safer["found"]:
        transaction.safer_route_available = "yes"
        transaction.safer_route_counterparty_id = safer.get("counterparty_id")
        transaction.safer_route_description = safer.get("explanation")
        transaction.original_objective = safer.get("original_objective")

    return rehearsal
