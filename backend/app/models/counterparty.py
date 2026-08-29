"""Counterparty model — verified/unverified transaction recipients."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Float, Integer, Boolean, Text
from app.database import Base


class Counterparty(Base):
    __tablename__ = "counterparties"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    counterparty_type = Column(String, nullable=False)  # supplier, vendor, employee, bank, wallet, unknown
    account_identifier = Column(String, nullable=True)  # bank account, wallet address, etc.

    # Verification
    verification_status = Column(String, default="unverified")  # verified, unverified, pending, rejected
    verified_at = Column(DateTime, nullable=True)
    verified_by = Column(String, nullable=True)

    # Risk
    risk_level = Column(String, default="unknown")  # low, medium, high, critical, unknown
    risk_score = Column(Integer, default=50)

    # History
    total_transactions = Column(Integer, default=0)
    total_volume = Column(Float, default=0.0)
    last_transaction_at = Column(DateTime, nullable=True)

    # Status
    is_approved = Column(Boolean, default=False)
    is_blocked = Column(Boolean, default=False)
    notes = Column(Text, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
