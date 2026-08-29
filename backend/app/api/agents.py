"""Agent management endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.agent import Agent
from app.models.behaviour_profile import BehaviourProfile
from app.models.agent_permission import AgentPermission
from app.models.transaction import Transaction
from app.schemas.schemas import AgentResponse, AgentDetailResponse, BehaviourResponse, PermissionResponse
from app.security.auth import get_current_user
from app.engine.autonomy import get_autonomy_status

router = APIRouter(prefix="/agents", tags=["Agents"])


@router.get("", response_model=List[AgentResponse])
def list_agents(db: Session = Depends(get_db), user=Depends(get_current_user)):
    """List all registered AI agents."""
    agents = db.query(Agent).order_by(Agent.name).all()
    return [AgentResponse.model_validate(a) for a in agents]


@router.get("/{agent_id}")
def get_agent(agent_id: str, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Get detailed agent information including permissions, behaviour, and autonomy."""
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found.")

    profile = db.query(BehaviourProfile).filter(BehaviourProfile.agent_id == agent_id).first()
    permissions = db.query(AgentPermission).filter(AgentPermission.agent_id == agent_id).all()

    # Build response
    result = AgentDetailResponse.model_validate(agent)
    result.permissions = [PermissionResponse.model_validate(p) for p in permissions]
    if profile:
        result.behaviour = BehaviourResponse.model_validate(profile)

    # Get autonomy status
    autonomy = get_autonomy_status(agent)

    # Get recent transactions
    recent_txns = db.query(Transaction).filter(
        Transaction.agent_id == agent_id
    ).order_by(Transaction.created_at.desc()).limit(10).all()

    return {
        "agent": result,
        "autonomy": autonomy,
        "recent_transactions": [
            {
                "id": t.id,
                "amount": t.amount,
                "recipient_name": t.recipient_name,
                "purpose": t.purpose,
                "status": t.status,
                "decision": t.decision,
                "uncertainty_score": t.uncertainty_score,
                "created_at": t.created_at.isoformat() if t.created_at else None,
            }
            for t in recent_txns
        ],
    }
