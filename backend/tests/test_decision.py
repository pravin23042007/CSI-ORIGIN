"""Unit tests for decision engine and threshold mapping."""

import pytest
from app.engine.decision import determine_decision
from app.config import settings


def test_decision_flow_threshold():
    assert determine_decision(10) == "FLOW"
    assert determine_decision(25) == "FLOW"


def test_decision_narrow_threshold():
    assert determine_decision(26) == "NARROW"
    assert determine_decision(40) == "NARROW"


def test_decision_rehearse_threshold():
    assert determine_decision(41) == "REHEARSE"
    assert determine_decision(60) == "REHEARSE"


def test_decision_confirm_threshold():
    assert determine_decision(61) == "CONFIRM"
    assert determine_decision(75) == "CONFIRM"


def test_decision_escalate_threshold():
    assert determine_decision(76) == "ESCALATE"
    assert determine_decision(90) == "ESCALATE"


def test_decision_freeze_threshold():
    assert determine_decision(91) == "FREEZE"
    assert determine_decision(100) == "FREEZE"
