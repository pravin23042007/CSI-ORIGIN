"""Security decision — records the decision made for a transaction."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Integer, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class SecurityDecision(Base):
    __tablename__ = "security_decisions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    transaction_id = Column(String, ForeignKey("transactions.id"), nullable=False, unique=True)

    decision = Column(String, nullable=False)  # FLOW, NARROW, REHEARSE, CONFIRM, ESCALATE, FREEZE
    uncertainty_score = Column(Integer, nullable=False)
    autonomy_at_decision = Column(Integer, nullable=True)

    # Reasoning
    primary_reason = Column(Text, nullable=False)
    contributing_factors = Column(Text, nullable=True)  # JSON list
    recommendation = Column(Text, nullable=True)

    # If NARROW
    allowed_amount = Column(Integer, nullable=True)
    requires_confirmation_for = Column(Integer, nullable=True)

    # Resolution
    resolved_by = Column(String, nullable=True)  # user_id or "system"
    resolution = Column(String, nullable=True)  # approved, rejected, safer_route, escalated
    resolved_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    transaction = relationship("Transaction", back_populates="security_decision")
