"""Policy model — configurable security policies."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Float, Boolean, Text, Integer
from app.database import Base


class Policy(Base):
    __tablename__ = "policies"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)  # transaction_limit, counterparty, instruction, consequence
    description = Column(Text, nullable=True)

    # Policy parameters
    param_type = Column(String, nullable=False)  # max_amount, requires_verification, requires_rehearsal, blocked
    param_value = Column(String, nullable=False)  # e.g., "25000", "true"
    param_unit = Column(String, nullable=True)  # INR, count, boolean

    # Scope
    applies_to = Column(String, default="all")  # all, agent_type, specific_agent_id
    priority = Column(Integer, default=100)  # Lower = higher priority

    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
