"""AI Agent model — represents an autonomous financial agent."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Float, Integer, Boolean, Text
from sqlalchemy.orm import relationship
from app.database import Base


class Agent(Base):
    __tablename__ = "agents"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    agent_type = Column(String, nullable=False, default="financial")  # financial, payment, treasury
    owner = Column(String, nullable=False)
    status = Column(String, nullable=False, default="active")  # active, suspended, watch, inactive
    description = Column(Text, nullable=True)

    # Authority
    max_single_transaction = Column(Float, nullable=False, default=25000.0)
    max_daily_transaction = Column(Float, nullable=False, default=100000.0)
    daily_used = Column(Float, default=0.0)

    # Autonomy
    max_autonomy = Column(Integer, default=100)
    current_autonomy = Column(Integer, default=100)

    # Risk
    risk_state = Column(String, default="normal")  # normal, watch, elevated, critical

    # Metadata
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    last_activity = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)

    # Relationships
    permissions = relationship("AgentPermission", back_populates="agent", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="agent")
    behaviour_profile = relationship("BehaviourProfile", back_populates="agent", uselist=False)
