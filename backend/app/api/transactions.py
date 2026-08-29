"""Transaction lifecycle endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timezone

from app.database import get_db
from app.models.transaction import Transaction
from app.models.agent import Agent
from app.models.counterparty import Counterparty
from app.models.audit_log import AuditLog
from app.schemas.schemas import (
    TransactionCreateRequest, TransactionResponse, TransactionDetailResponse,
    RiskAssessmentResponse, SecurityDecisionResponse, RehearsalResponse, AuditLogResponse,
)
from app.security.auth import get_current_user
from app.services.transaction_service import (
    create_transaction, evaluate_transaction, rehearse_transaction,
    approve_transaction, execute_transaction, reject_transaction,
)

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.get("", response_model=List[TransactionResponse])
def list_transactions(
    agent_id: Optional[str] = None,
    decision: Optional[str] = None,
    status: Optional[str] = None,
    min_amount: Optional[float] = None,
    max_amount: Optional[float] = None,
    search: Optional[str] = None,
    sort_by: Optional[str] = "created_at",
    sort_order: Optional[str] = "desc",
    limit: int = Query(default=50, le=200),
    offset: int = 0,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """List transactions with filtering, sorting, and pagination."""
    query = db.query(Transaction)

    if agent_id:
        query = query.filter(Transaction.agent_id == agent_id)
    if decision:
        query = query.filter(Transaction.decision == decision)
    if status:
        query = query.filter(Transaction.status == status)
    if min_amount is not None:
        query = query.filter(Transaction.amount >= min_amount)
    if max_amount is not None:
        query = query.filter(Transaction.amount <= max_amount)
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Transaction.recipient_name.ilike(search_term)) |
            (Transaction.purpose.ilike(search_term)) |
            (Transaction.description.ilike(search_term))
        )

    # Sorting
    sort_column = getattr(Transaction, sort_by, Transaction.created_at)
    if sort_order == "asc":
        query = query.order_by(sort_column.asc())
    else:
        query = query.order_by(sort_column.desc())

    transactions = query.offset(offset).limit(limit).all()

    results = []
    for t in transactions:
        resp = TransactionResponse.model_validate(t)
        # Populate agent/counterparty names
        agent = db.query(Agent).filter(Agent.id == t.agent_id).first()
        resp.agent_name = agent.name if agent else None
        if t.counterparty_id:
            cp = db.query(Counterparty).filter(Counterparty.id == t.counterparty_id).first()
            resp.counterparty_name = cp.name if cp else None
        results.append(resp)

    return results


@router.get("/{transaction_id}")
def get_transaction(transaction_id: str, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Get detailed transaction with risk assessment, decision, rehearsal, and audit log."""
    txn = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found.")

    agent = db.query(Agent).filter(Agent.id == txn.agent_id).first()

    result = {
        "transaction": TransactionResponse.model_validate(txn),
        "risk_assessment": None,
        "security_decision": None,
        "rehearsal": None,
        "audit_logs": [],
    }

    result["transaction"].agent_name = agent.name if agent else None
    if txn.counterparty_id:
        cp = db.query(Counterparty).filter(Counterparty.id == txn.counterparty_id).first()
        result["transaction"].counterparty_name = cp.name if cp else None

    if txn.risk_assessment:
        result["risk_assessment"] = RiskAssessmentResponse.model_validate(txn.risk_assessment)
    if txn.security_decision:
        result["security_decision"] = SecurityDecisionResponse.model_validate(txn.security_decision)
    if txn.rehearsal:
        result["rehearsal"] = RehearsalResponse.model_validate(txn.rehearsal)

    audit_logs = db.query(AuditLog).filter(
        AuditLog.transaction_id == transaction_id
    ).order_by(AuditLog.created_at.asc()).all()
    result["audit_logs"] = [AuditLogResponse.model_validate(a) for a in audit_logs]

    return result


@router.post("", response_model=TransactionResponse)
def create_new_transaction(
    req: TransactionCreateRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Create a new transaction."""
    agent = db.query(Agent).filter(Agent.id == req.agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found.")

    txn = create_transaction(db, req.model_dump())
    db.commit()
    db.refresh(txn)
    resp = TransactionResponse.model_validate(txn)
    resp.agent_name = agent.name
    return resp


@router.post("/{transaction_id}/evaluate")
def evaluate(transaction_id: str, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Evaluate a pending transaction through the security engine."""
    txn = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found.")
    if txn.status not in ("pending", "evaluating"):
        raise HTTPException(status_code=400, detail=f"Cannot evaluate transaction in state: {txn.status}")

    result = evaluate_transaction(db, txn)
    db.commit()

    # Refresh and return
    db.refresh(txn)
    return get_transaction(transaction_id, db, user)


@router.post("/{transaction_id}/rehearse")
def rehearse(transaction_id: str, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Run a rehearsal (simulation) for the transaction."""
    txn = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found.")
    if txn.status in ("frozen", "executed", "rejected"):
        raise HTTPException(status_code=400, detail=f"Cannot rehearse transaction in state: {txn.status}")

    result = rehearse_transaction(db, txn)
    db.commit()
    db.refresh(txn)
    return get_transaction(transaction_id, db, user)


@router.post("/{transaction_id}/approve")
def approve(
    transaction_id: str,
    use_safer_route: bool = False,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Approve a transaction for execution."""
    txn = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found.")

    try:
        txn = approve_transaction(db, txn, user.id, use_safer_route)
        db.commit()
        db.refresh(txn)
        return get_transaction(transaction_id, db, user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{transaction_id}/execute")
def execute(transaction_id: str, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Execute an approved transaction."""
    txn = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found.")

    try:
        txn = execute_transaction(db, txn)
        db.commit()
        db.refresh(txn)
        return get_transaction(transaction_id, db, user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{transaction_id}/reject")
def reject(
    transaction_id: str,
    reason: str = "",
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Reject a transaction."""
    txn = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found.")

    txn = reject_transaction(db, txn, user.id, reason)
    db.commit()
    db.refresh(txn)
    return get_transaction(transaction_id, db, user)
