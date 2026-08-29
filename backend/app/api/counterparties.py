"""Counterparty management endpoints."""

from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.counterparty import Counterparty
from app.schemas.schemas import CounterpartyResponse, CounterpartyVerifyRequest
from app.security.auth import get_current_user
from app.services.audit_service import log_event

router = APIRouter(prefix="/counterparties", tags=["Counterparties"])


@router.get("", response_model=List[CounterpartyResponse])
def list_counterparties(db: Session = Depends(get_db), user=Depends(get_current_user)):
    """List all counterparties."""
    cps = db.query(Counterparty).order_by(Counterparty.name).all()
    return [CounterpartyResponse.model_validate(c) for c in cps]


@router.get("/{counterparty_id}", response_model=CounterpartyResponse)
def get_counterparty(counterparty_id: str, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Get counterparty details."""
    cp = db.query(Counterparty).filter(Counterparty.id == counterparty_id).first()
    if not cp:
        raise HTTPException(status_code=404, detail="Counterparty not found.")
    return CounterpartyResponse.model_validate(cp)


@router.post("/verify")
def verify_counterparty(
    req: CounterpartyVerifyRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Update counterparty verification status."""
    cp = db.query(Counterparty).filter(Counterparty.id == req.counterparty_id).first()
    if not cp:
        raise HTTPException(status_code=404, detail="Counterparty not found.")

    cp.verification_status = req.verification_status
    if req.verification_status == "verified":
        cp.verified_at = datetime.now(timezone.utc)
        cp.verified_by = user.id
        cp.is_approved = True
        cp.risk_level = "low"
        cp.risk_score = 10

    if req.notes:
        cp.notes = req.notes

    cp.updated_at = datetime.now(timezone.utc)

    log_event(
        db, "counterparty_verified",
        f"Counterparty '{cp.name}' status updated to {req.verification_status}",
        actor=user.id, actor_type="user",
    )

    db.commit()
    db.refresh(cp)
    return CounterpartyResponse.model_validate(cp)
