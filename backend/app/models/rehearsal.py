"""Rehearsal model — simulated transaction execution results."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Float, Integer, Boolean, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class Rehearsal(Base):
    __tablename__ = "rehearsals"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    transaction_id = Column(String, ForeignKey("transactions.id"), nullable=False, unique=True)

    # Simulation results
    simulated_balance_after = Column(Float, nullable=True)
    counterparty_verified = Column(Boolean, default=False)
    counterparty_exposure_increase = Column(Float, default=0.0)
    is_reversible = Column(Boolean, default=True)
    policy_violations = Column(Text, nullable=True)  # JSON list
    consequence_summary = Column(Text, nullable=True)

    # Risk assessment in simulation
    simulation_risk_score = Column(Integer, default=0)
    simulation_notes = Column(Text, nullable=True)

    # Safer route
    safer_route_found = Column(Boolean, default=False)
    safer_route_counterparty_id = Column(String, ForeignKey("counterparties.id"), nullable=True)
    safer_route_counterparty_name = Column(String, nullable=True)
    safer_route_account = Column(String, nullable=True)
    original_objective = Column(String, nullable=True)
    objective_preserved = Column(Boolean, default=False)
    safer_route_explanation = Column(Text, nullable=True)

    status = Column(String, default="completed")  # running, completed, failed
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    transaction = relationship("Transaction", back_populates="rehearsal")
    safer_counterparty = relationship("Counterparty", foreign_keys=[safer_route_counterparty_id])
