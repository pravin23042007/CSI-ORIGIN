"""Integration tests for the complete transaction lifecycle."""

import pytest
from app.database import Base, SessionLocal, engine
from app.models import *
from app.services.transaction_service import (
    create_transaction,
    evaluate_transaction,
    rehearse_transaction,
    approve_transaction,
    execute_transaction,
    reject_transaction,
)


@pytest.fixture(scope="module")
def db_session():
    Base.metadata.create_all(bind=engine)
    session = SessionLocal()
    yield session
    session.close()


def test_normal_transaction_flow(db_session):
    agent = db_session.query(Agent).filter(Agent.name == "FinanceBot").first()
    if not agent:
        pytest.skip("Database not seeded yet")

    cp = db_session.query(Counterparty).filter(Counterparty.name == "Supplier ABC").first()

    txn_data = {
        "agent_id": agent.id,
        "amount": 4000.0,
        "currency": "INR",
        "recipient_name": cp.name,
        "counterparty_id": cp.id,
        "purpose": "Office supply invoice",
        "instruction_source": "trusted_policy",
    }

    txn = create_transaction(db_session, txn_data)
    assert txn.status == "pending"

    res = evaluate_transaction(db_session, txn)
    assert res["decision"].decision == "FLOW"
    assert txn.decision == "FLOW"
    assert txn.status == "evaluated"

    executed = execute_transaction(db_session, txn)
    assert executed.status == "executed"
    assert executed.executed_at is not None


def test_frozen_transaction_cannot_execute(db_session):
    agent = db_session.query(Agent).filter(Agent.name == "FinanceBot").first()
    if not agent:
        pytest.skip("Database not seeded yet")

    txn_data = {
        "agent_id": agent.id,
        "amount": 10000000.0,
        "currency": "INR",
        "recipient_name": "Unknown Recipient",
        "purpose": "Emergency wire transfer",
        "instruction_source": "untrusted_input",
    }

    txn = create_transaction(db_session, txn_data)
    evaluate_transaction(db_session, txn)
    assert txn.decision == "FREEZE"
    assert txn.status == "frozen"

    with pytest.raises(ValueError, match="cannot be approved|cannot be executed"):
        approve_transaction(db_session, txn, "user-admin-001")
