"""Dashboard summary endpoint."""

from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.agent import Agent
from app.models.transaction import Transaction
from app.models.security_event import SecurityEvent
from app.schemas.schemas import DashboardSummary, AgentResponse, TransactionResponse, SecurityEventResponse
from app.security.auth import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary")
def get_summary(db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Executive overview — aggregate metrics and recent activity."""
    agents = db.query(Agent).all()
    total_agents = len(agents)
    active_agents = len([a for a in agents if a.status == "active"])

    # Aggregate autonomy
    if agents:
        avg_autonomy = sum(a.current_autonomy for a in agents) / len(agents)
    else:
        avg_autonomy = 0

    # Today's transactions
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    all_txns = db.query(Transaction).all()
    today_txns = [t for t in all_txns if t.created_at and t.created_at.replace(tzinfo=timezone.utc) >= today_start]

    transactions_today = len(today_txns) if today_txns else len(all_txns)  # Fallback to all for demo
    evaluated = len([t for t in all_txns if t.decision is not None])
    restricted = len([t for t in all_txns if t.decision in ("NARROW", "REHEARSE", "CONFIRM", "ESCALATE", "FREEZE")])
    escalated = len([t for t in all_txns if t.decision in ("ESCALATE", "FREEZE")])

    # Decision distribution
    distribution = {}
    for d in ["FLOW", "NARROW", "REHEARSE", "CONFIRM", "ESCALATE", "FREEZE"]:
        count = len([t for t in all_txns if t.decision == d])
        distribution[d] = count

    total_decided = sum(distribution.values())
    distribution_pct = {}
    for k, v in distribution.items():
        distribution_pct[k] = round(v / total_decided * 100, 1) if total_decided > 0 else 0

    # Recent security events
    recent_events = db.query(SecurityEvent).order_by(SecurityEvent.created_at.desc()).limit(5).all()

    # Recent transactions
    recent_txns = db.query(Transaction).order_by(Transaction.created_at.desc()).limit(8).all()

    # High risk agents
    high_risk = [a for a in agents if a.risk_state in ("watch", "elevated", "critical")]

    return {
        "total_agents": total_agents,
        "active_agents": active_agents,
        "transactions_today": transactions_today,
        "transactions_evaluated": evaluated,
        "transactions_restricted": restricted,
        "transactions_escalated": escalated,
        "aggregate_autonomy": round(avg_autonomy, 1),
        "decision_distribution": distribution,
        "decision_distribution_pct": distribution_pct,
        "recent_security_events": [SecurityEventResponse.model_validate(e) for e in recent_events],
        "recent_transactions": [
            {
                **TransactionResponse.model_validate(t).model_dump(),
                "agent_name": next((a.name for a in agents if a.id == t.agent_id), None),
            }
            for t in recent_txns
        ],
        "high_risk_agents": [AgentResponse.model_validate(a) for a in high_risk],
    }
