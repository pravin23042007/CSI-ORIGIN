"""Security event — notable security incidents and alerts."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Integer, Text, ForeignKey
from app.database import Base


class SecurityEvent(Base):
    __tablename__ = "security_events"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    agent_id = Column(String, ForeignKey("agents.id"), nullable=True)
    transaction_id = Column(String, ForeignKey("transactions.id"), nullable=True)

    event_type = Column(String, nullable=False)
    # authority_exceeded, behaviour_anomaly, counterparty_risk,
    # instruction_injection, policy_violation, autonomy_depleted,
    # freeze_triggered, escalation_required, safer_route_proposed

    severity = Column(String, nullable=False, default="medium")  # low, medium, high, critical
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    details = Column(Text, nullable=True)  # JSON

    status = Column(String, default="active")  # active, acknowledged, resolved, dismissed
    resolved_by = Column(String, nullable=True)
    resolved_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
