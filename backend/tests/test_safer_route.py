"""Unit tests for objective-preserving intervention and safer route finder."""

import pytest
from app.models.transaction import Transaction
from app.models.counterparty import Counterparty
from app.engine.safer_route import extract_intent


def test_extract_intent_supplier_payment():
    txn = Transaction(
        recipient_name="Wallet X (New)",
        purpose="Payment to Supplier ABC for inventory restock",
        description="Routine monthly order"
    )
    intent = extract_intent(txn)
    assert intent["is_payment"] is True
    assert intent["is_supplier_related"] is True
    assert "Abc" in intent["entity_name"] or "Supplier" in intent["entity_name"] or intent["entity_name"] == "Wallet X (New)"


def test_extract_intent_generic():
    txn = Transaction(
        recipient_name="Vendor XYZ Corp",
        purpose="Consulting service fee",
        description=""
    )
    intent = extract_intent(txn)
    assert intent["is_payment"] is True
    assert intent["entity_name"] is not None
