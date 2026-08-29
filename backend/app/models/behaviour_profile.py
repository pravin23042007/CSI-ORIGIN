"""Behaviour profile — baseline behaviour metrics for an agent."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Float, Integer, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class BehaviourProfile(Base):
    __tablename__ = "behaviour_profiles"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    agent_id = Column(String, ForeignKey("agents.id"), nullable=False, unique=True)

    # Behavioural baselines
    avg_transaction_amount = Column(Float, default=0.0)
    max_historical_amount = Column(Float, default=0.0)
    avg_daily_transactions = Column(Integer, default=0)
    typical_counterparty_count = Column(Integer, default=0)
    typical_hours_start = Column(Integer, default=9)   # 24-hour
    typical_hours_end = Column(Integer, default=18)
    new_counterparty_rate = Column(Float, default=0.0)  # fraction of txns to new counterparties

    # Deviation tracking
    consecutive_normal_transactions = Column(Integer, default=0)
    total_evaluated_transactions = Column(Integer, default=0)
    total_flagged_transactions = Column(Integer, default=0)

    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    agent = relationship("Agent", back_populates="behaviour_profile")
