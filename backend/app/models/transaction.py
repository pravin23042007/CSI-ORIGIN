"""Transaction model — full lifecycle from creation to execution."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Float, Integer, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    agent_id = Column(String, ForeignKey("agents.id"), nullable=False)
    counterparty_id = Column(String, ForeignKey("counterparties.id"), nullable=True)

    # Transaction details
    amount = Column(Float, nullable=False)
    currency = Column(String, default="INR")
    recipient_name = Column(String, nullable=False)
    recipient_account = Column(String, nullable=True)
    purpose = Column(String, nullable=False)
    description = Column(Text, nullable=True)

    # Instruction source
    instruction_source = Column(String, default="agent_generated")
    # trusted_policy, authorized_user, agent_generated, internal_document,
    # external_document, web_content, untrusted_input
    instruction_content = Column(Text, nullable=True)

    # Status
    status = Column(String, default="pending")
    # pending, evaluating, evaluated, rehearsing, rehearsed,
    # approved, executing, executed, rejected, frozen, narrowed

    # Decision
    decision = Column(String, nullable=True)  # FLOW, NARROW, REHEARSE, CONFIRM, ESCALATE, FREEZE
    uncertainty_score = Column(Integer, nullable=True)

    # Safer route
    safer_route_available = Column(String, nullable=True)  # yes, no
    safer_route_counterparty_id = Column(String, ForeignKey("counterparties.id"), nullable=True)
    safer_route_description = Column(Text, nullable=True)
    original_objective = Column(String, nullable=True)

    # Narrowing
    narrowed_amount = Column(Float, nullable=True)
    remaining_amount = Column(Float, nullable=True)

    # Timestamps
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    evaluated_at = Column(DateTime, nullable=True)
    decided_at = Column(DateTime, nullable=True)
    executed_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    agent = relationship("Agent", back_populates="transactions")
    counterparty = relationship("Counterparty", foreign_keys=[counterparty_id])
    safer_route_counterparty = relationship("Counterparty", foreign_keys=[safer_route_counterparty_id])
    risk_assessment = relationship("RiskAssessment", back_populates="transaction", uselist=False)
    security_decision = relationship("SecurityDecision", back_populates="transaction", uselist=False)
    rehearsal = relationship("Rehearsal", back_populates="transaction", uselist=False)
    audit_logs = relationship("AuditLog", back_populates="transaction", order_by="AuditLog.created_at")
