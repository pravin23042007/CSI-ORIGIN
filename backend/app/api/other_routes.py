"""Policy management, Audit trail, and Security event endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timezone

from app.database import get_db
from app.models.policy import Policy
from app.models.audit_log import AuditLog
from app.models.security_event import SecurityEvent
from app.schemas.schemas import PolicyResponse, PolicyUpdateRequest, AuditLogResponse, SecurityEventResponse
from app.security.auth import get_current_user
from app.services.audit_service import log_event

# ── Policies ──────────────────────────────────────────────────────────────

policy_router = APIRouter(prefix="/policies", tags=["Policies"])


@policy_router.get("", response_model=List[PolicyResponse])
def list_policies(db: Session = Depends(get_db), user=Depends(get_current_user)):
    """List all security policies."""
    policies = db.query(Policy).order_by(Policy.priority, Policy.name).all()
    return [PolicyResponse.model_validate(p) for p in policies]


@policy_router.put("/{policy_id}", response_model=PolicyResponse)
def update_policy(
    policy_id: str,
    req: PolicyUpdateRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Update a policy parameter."""
    policy = db.query(Policy).filter(Policy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found.")

    if req.param_value is not None:
        old_value = policy.param_value
        policy.param_value = req.param_value
        log_event(
            db, "policy_updated",
            f"Policy '{policy.name}' updated: {old_value} → {req.param_value}",
            actor=user.id, actor_type="user",
        )
    if req.is_active is not None:
        policy.is_active = req.is_active
    if req.description is not None:
        policy.description = req.description

    policy.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(policy)
    return PolicyResponse.model_validate(policy)


# ── Audit Trail ───────────────────────────────────────────────────────────

audit_router = APIRouter(prefix="/audit", tags=["Audit Trail"])


@audit_router.get("", response_model=List[AuditLogResponse])
def list_audit_logs(
    transaction_id: Optional[str] = None,
    event_type: Optional[str] = None,
    limit: int = Query(default=100, le=500),
    offset: int = 0,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """List audit log entries."""
    query = db.query(AuditLog)
    if transaction_id:
        query = query.filter(AuditLog.transaction_id == transaction_id)
    if event_type:
        query = query.filter(AuditLog.event_type == event_type)

    logs = query.order_by(AuditLog.created_at.desc()).offset(offset).limit(limit).all()
    return [AuditLogResponse.model_validate(l) for l in logs]


# ── Security Events ──────────────────────────────────────────────────────

security_router = APIRouter(prefix="/security", tags=["Security Events"])


@security_router.get("/events", response_model=List[SecurityEventResponse])
def list_security_events(
    severity: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = Query(default=50, le=200),
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """List security events."""
    query = db.query(SecurityEvent)
    if severity:
        query = query.filter(SecurityEvent.severity == severity)
    if status:
        query = query.filter(SecurityEvent.status == status)

    events = query.order_by(SecurityEvent.created_at.desc()).limit(limit).all()
    return [SecurityEventResponse.model_validate(e) for e in events]


@security_router.post("/events/{event_id}/acknowledge")
def acknowledge_event(
    event_id: str,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Acknowledge a security event."""
    event = db.query(SecurityEvent).filter(SecurityEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Security event not found.")

    event.status = "acknowledged"
    event.resolved_by = user.id
    db.commit()
    return {"status": "acknowledged"}
