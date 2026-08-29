"""Audit service — creates immutable log entries for every important action."""

import json
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.audit_log import AuditLog
from app.models.security_event import SecurityEvent


def log_event(
    db: Session,
    event_type: str,
    description: str,
    actor: str = "system",
    actor_type: str = "system",
    transaction_id: str = None,
    decision: str = None,
    risk_level: str = None,
    details: dict = None,
) -> AuditLog:
    """Create an immutable audit log entry."""
    entry = AuditLog(
        transaction_id=transaction_id,
        event_type=event_type,
        actor=actor,
        actor_type=actor_type,
        description=description,
        details=json.dumps(details) if details else None,
        decision=decision,
        risk_level=risk_level,
    )
    db.add(entry)
    return entry


def create_security_event(
    db: Session,
    event_type: str,
    severity: str,
    title: str,
    description: str,
    agent_id: str = None,
    transaction_id: str = None,
    details: dict = None,
) -> SecurityEvent:
    """Create a security event / alert."""
    event = SecurityEvent(
        agent_id=agent_id,
        transaction_id=transaction_id,
        event_type=event_type,
        severity=severity,
        title=title,
        description=description,
        details=json.dumps(details) if details else None,
    )
    db.add(event)
    return event
