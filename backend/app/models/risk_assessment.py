"""Risk assessment — per-transaction multi-factor risk scores."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Integer, Float, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    transaction_id = Column(String, ForeignKey("transactions.id"), nullable=False, unique=True)

    # Individual factor scores (each 0–100 normalized, weighted to final)
    identity_score = Column(Integer, default=0)
    identity_status = Column(String, default="pending")  # verified, failed, pending
    identity_detail = Column(Text, nullable=True)

    authority_score = Column(Integer, default=0)
    authority_status = Column(String, default="pending")
    authority_detail = Column(Text, nullable=True)

    intent_score = Column(Integer, default=0)
    intent_status = Column(String, default="pending")  # likely_legitimate, uncertain, suspicious
    intent_detail = Column(Text, nullable=True)

    behaviour_score = Column(Integer, default=0)  # 0 = normal, 100 = extreme deviation
    behaviour_status = Column(String, default="pending")  # normal, minor_deviation, high_deviation, extreme_deviation
    behaviour_detail = Column(Text, nullable=True)

    counterparty_score = Column(Integer, default=0)
    counterparty_status = Column(String, default="pending")  # verified, unverified, blocked, unknown
    counterparty_detail = Column(Text, nullable=True)

    instruction_score = Column(Integer, default=0)
    instruction_status = Column(String, default="pending")  # trusted, medium_uncertainty, high_uncertainty, suspicious
    instruction_detail = Column(Text, nullable=True)

    context_score = Column(Integer, default=0)
    context_status = Column(String, default="pending")  # normal, minor_deviation, high_deviation
    context_detail = Column(Text, nullable=True)

    consequence_score = Column(Integer, default=0)
    consequence_status = Column(String, default="pending")  # low, medium, high, critical
    consequence_detail = Column(Text, nullable=True)

    # Aggregated
    total_uncertainty = Column(Integer, default=0)  # 0–100
    autonomy_consumed = Column(Integer, default=0)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    transaction = relationship("Transaction", back_populates="risk_assessment")
