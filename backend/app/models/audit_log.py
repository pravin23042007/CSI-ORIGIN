"""Audit log — immutable record of every significant action."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    transaction_id = Column(String, ForeignKey("transactions.id"), nullable=True, index=True)

    # Event
    event_type = Column(String, nullable=False)
    # transaction_created, identity_verified, authority_checked,
    # behaviour_evaluated, counterparty_evaluated, instruction_evaluated,
    # uncertainty_calculated, decision_made, rehearsal_performed,
    # safer_route_found, user_approved, user_rejected, transaction_executed,
    # transaction_frozen, autonomy_updated, policy_violation

    actor = Column(String, nullable=False)  # system, user_id, agent_id
    actor_type = Column(String, default="system")  # system, user, agent

    description = Column(Text, nullable=False)
    details = Column(Text, nullable=True)  # JSON additional data

    # Context
    decision = Column(String, nullable=True)
    risk_level = Column(String, nullable=True)  # low, medium, high, critical

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    transaction = relationship("Transaction", back_populates="audit_logs")
