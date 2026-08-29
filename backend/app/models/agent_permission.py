"""Agent permissions — defines allowed operations and counterparties."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class AgentPermission(Base):
    __tablename__ = "agent_permissions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    agent_id = Column(String, ForeignKey("agents.id"), nullable=False)
    permission_type = Column(String, nullable=False)  # operation, counterparty, policy_binding
    value = Column(String, nullable=False)  # e.g., "payment", "supplier_abc_id", "policy_id"
    description = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    agent = relationship("Agent", back_populates="permissions")
