"""Unit tests for the autonomy controller."""

import pytest
from app.models.agent import Agent
from app.models.risk_assessment import RiskAssessment
from app.engine.autonomy import consume_autonomy, recover_autonomy, restrict_autonomy, manual_restore, get_autonomy_status


def test_autonomy_consumption():
    agent = Agent(name="FinanceBot", max_autonomy=100, current_autonomy=100, risk_state="normal")
    assessment = RiskAssessment(autonomy_consumed=25, total_uncertainty=60)
    consumed = consume_autonomy(agent, assessment)
    assert consumed == 25
    assert agent.current_autonomy == 75


def test_autonomy_recovery():
    agent = Agent(name="FinanceBot", max_autonomy=100, current_autonomy=80, risk_state="normal")
    recovered = recover_autonomy(agent, 5)
    assert recovered == 5
    assert agent.current_autonomy == 85


def test_autonomy_recovery_cap():
    agent = Agent(name="FinanceBot", max_autonomy=100, current_autonomy=98, risk_state="normal")
    recovered = recover_autonomy(agent, 10)
    assert agent.current_autonomy == 100


def test_autonomy_restriction_and_risk_state():
    agent = Agent(name="FinanceBot", max_autonomy=100, current_autonomy=70, risk_state="normal")
    restrict_autonomy(agent, "critical")
    assert agent.current_autonomy == 10
    assert agent.risk_state == "critical"


def test_manual_restore():
    agent = Agent(name="FinanceBot", max_autonomy=100, current_autonomy=20, risk_state="elevated")
    res = manual_restore(agent, 80)
    assert agent.current_autonomy == 80
    assert agent.risk_state == "normal"


def test_get_autonomy_status():
    agent = Agent(name="FinanceBot", max_autonomy=100, current_autonomy=74, risk_state="watch")
    status = get_autonomy_status(agent)
    assert status["current"] == 74
    assert status["maximum"] == 100
    assert status["percentage"] == 74.0
    assert status["level"] == "moderate"
