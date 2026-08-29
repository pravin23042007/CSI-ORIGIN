"""Autonomy controller — manages dynamic autonomy capacity for agents.

Core principle: Autonomy is a dynamic capacity that decreases when
uncertainty and consequence increase, and gradually recovers through
successful verified transactions.

Important: Successful behaviour NEVER automatically increases financial
authority. Behavioural confidence influences uncertainty, but authority
remains policy-controlled.
"""

from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.agent import Agent
from app.models.risk_assessment import RiskAssessment
from app.config import settings


def consume_autonomy(agent: Agent, assessment: RiskAssessment) -> int:
    """Reduce agent autonomy based on transaction uncertainty.
    
    Returns the amount of autonomy consumed.
    """
    consumed = assessment.autonomy_consumed
    agent.current_autonomy = max(0, agent.current_autonomy - consumed)

    # Update risk state based on remaining autonomy
    if agent.current_autonomy <= 10:
        agent.risk_state = "critical"
    elif agent.current_autonomy <= 30:
        agent.risk_state = "elevated"
    elif agent.current_autonomy <= 50:
        agent.risk_state = "watch"
    else:
        agent.risk_state = "normal"

    agent.last_activity = datetime.now(timezone.utc)
    return consumed


def recover_autonomy(agent: Agent, amount: float = None) -> int:
    """Gradually restore autonomy after successful transactions.
    
    Returns the amount recovered.
    """
    if amount is None:
        amount = settings.autonomy_recovery_rate

    old = agent.current_autonomy
    agent.current_autonomy = min(agent.max_autonomy, agent.current_autonomy + int(amount))
    recovered = agent.current_autonomy - old

    # Update risk state
    if agent.current_autonomy > 50 and agent.risk_state in ("watch", "elevated"):
        agent.risk_state = "normal"
    elif agent.current_autonomy > 30 and agent.risk_state == "elevated":
        agent.risk_state = "watch"

    return recovered


def restrict_autonomy(agent: Agent, severity: str = "moderate") -> int:
    """Apply a larger autonomy restriction due to security events.
    
    Returns amount consumed.
    """
    severity_map = {
        "minor": 10,
        "moderate": 25,
        "major": 40,
        "critical": 60,
    }

    consumed = severity_map.get(severity, 25)
    old = agent.current_autonomy
    agent.current_autonomy = max(0, agent.current_autonomy - consumed)
    actual = old - agent.current_autonomy

    # Update risk state
    if agent.current_autonomy <= 10:
        agent.risk_state = "critical"
    elif agent.current_autonomy <= 30:
        agent.risk_state = "elevated"
    elif agent.current_autonomy <= 50:
        agent.risk_state = "watch"

    return actual


def manual_restore(agent: Agent, new_autonomy: int, reason: str = None) -> dict:
    """Allow manual restoration of autonomy by authorized reviewer.
    
    Note: This does NOT change authority limits — only autonomy capacity.
    """
    old = agent.current_autonomy
    agent.current_autonomy = min(agent.max_autonomy, max(0, new_autonomy))

    # Update risk state
    if agent.current_autonomy > 50:
        agent.risk_state = "normal"
    elif agent.current_autonomy > 30:
        agent.risk_state = "watch"
    elif agent.current_autonomy > 10:
        agent.risk_state = "elevated"
    else:
        agent.risk_state = "critical"

    return {
        "previous_autonomy": old,
        "new_autonomy": agent.current_autonomy,
        "risk_state": agent.risk_state,
    }


def get_autonomy_status(agent: Agent) -> dict:
    """Get detailed autonomy status for display."""
    capacity_pct = (agent.current_autonomy / agent.max_autonomy * 100) if agent.max_autonomy > 0 else 0

    if capacity_pct >= 80:
        level = "high"
        description = "Full operational autonomy. Agent can execute routine transactions independently."
    elif capacity_pct >= 50:
        level = "moderate"
        description = "Moderately restricted. Additional verification may be required for complex transactions."
    elif capacity_pct >= 25:
        level = "low"
        description = "Significantly restricted. Most transactions require human review."
    else:
        level = "minimal"
        description = "Near-zero autonomy. Agent operations effectively paused pending review."

    return {
        "current": agent.current_autonomy,
        "maximum": agent.max_autonomy,
        "percentage": round(capacity_pct, 1),
        "level": level,
        "risk_state": agent.risk_state,
        "description": description,
    }
