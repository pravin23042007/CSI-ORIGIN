"""Pydantic schemas for API request/response models."""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field


# ── Auth ──────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    class Config:
        from_attributes = True


# ── Agent ─────────────────────────────────────────────────────────────────

class AgentResponse(BaseModel):
    id: str
    name: str
    agent_type: str
    owner: str
    status: str
    description: Optional[str] = None
    max_single_transaction: float
    max_daily_transaction: float
    daily_used: float
    max_autonomy: int
    current_autonomy: int
    risk_state: str
    created_at: datetime
    last_activity: Optional[datetime] = None
    is_active: bool
    class Config:
        from_attributes = True

class AgentDetailResponse(AgentResponse):
    permissions: List["PermissionResponse"] = []
    behaviour: Optional["BehaviourResponse"] = None

class PermissionResponse(BaseModel):
    id: str
    permission_type: str
    value: str
    description: Optional[str] = None
    class Config:
        from_attributes = True

class BehaviourResponse(BaseModel):
    avg_transaction_amount: float
    max_historical_amount: float
    avg_daily_transactions: int
    typical_counterparty_count: int
    typical_hours_start: int
    typical_hours_end: int
    consecutive_normal_transactions: int
    total_evaluated_transactions: int
    total_flagged_transactions: int
    class Config:
        from_attributes = True


# ── Counterparty ──────────────────────────────────────────────────────────

class CounterpartyResponse(BaseModel):
    id: str
    name: str
    counterparty_type: str
    account_identifier: Optional[str] = None
    verification_status: str
    risk_level: str
    risk_score: int
    total_transactions: int
    total_volume: float
    last_transaction_at: Optional[datetime] = None
    is_approved: bool
    is_blocked: bool
    notes: Optional[str] = None
    created_at: datetime
    class Config:
        from_attributes = True

class CounterpartyVerifyRequest(BaseModel):
    counterparty_id: str
    verification_status: str = "verified"
    notes: Optional[str] = None


# ── Transaction ───────────────────────────────────────────────────────────

class TransactionCreateRequest(BaseModel):
    agent_id: str
    amount: float
    currency: str = "INR"
    recipient_name: str
    recipient_account: Optional[str] = None
    counterparty_id: Optional[str] = None
    purpose: str
    description: Optional[str] = None
    instruction_source: str = "agent_generated"
    instruction_content: Optional[str] = None

class TransactionResponse(BaseModel):
    id: str
    agent_id: str
    counterparty_id: Optional[str] = None
    amount: float
    currency: str
    recipient_name: str
    recipient_account: Optional[str] = None
    purpose: str
    description: Optional[str] = None
    instruction_source: str
    instruction_content: Optional[str] = None
    status: str
    decision: Optional[str] = None
    uncertainty_score: Optional[int] = None
    safer_route_available: Optional[str] = None
    safer_route_description: Optional[str] = None
    original_objective: Optional[str] = None
    narrowed_amount: Optional[float] = None
    remaining_amount: Optional[float] = None
    created_at: datetime
    evaluated_at: Optional[datetime] = None
    decided_at: Optional[datetime] = None
    executed_at: Optional[datetime] = None
    agent_name: Optional[str] = None
    counterparty_name: Optional[str] = None
    class Config:
        from_attributes = True

class TransactionDetailResponse(TransactionResponse):
    risk_assessment: Optional["RiskAssessmentResponse"] = None
    security_decision: Optional["SecurityDecisionResponse"] = None
    rehearsal: Optional["RehearsalResponse"] = None
    audit_logs: List["AuditLogResponse"] = []


# ── Risk Assessment ───────────────────────────────────────────────────────

class RiskAssessmentResponse(BaseModel):
    identity_score: int
    identity_status: str
    identity_detail: Optional[str] = None
    authority_score: int
    authority_status: str
    authority_detail: Optional[str] = None
    intent_score: int
    intent_status: str
    intent_detail: Optional[str] = None
    behaviour_score: int
    behaviour_status: str
    behaviour_detail: Optional[str] = None
    counterparty_score: int
    counterparty_status: str
    counterparty_detail: Optional[str] = None
    instruction_score: int
    instruction_status: str
    instruction_detail: Optional[str] = None
    context_score: int
    context_status: str
    context_detail: Optional[str] = None
    consequence_score: int
    consequence_status: str
    consequence_detail: Optional[str] = None
    total_uncertainty: int
    autonomy_consumed: int
    class Config:
        from_attributes = True


# ── Security Decision ────────────────────────────────────────────────────

class SecurityDecisionResponse(BaseModel):
    id: str
    decision: str
    uncertainty_score: int
    autonomy_at_decision: Optional[int] = None
    primary_reason: str
    contributing_factors: Optional[str] = None
    recommendation: Optional[str] = None
    allowed_amount: Optional[int] = None
    requires_confirmation_for: Optional[int] = None
    resolved_by: Optional[str] = None
    resolution: Optional[str] = None
    resolved_at: Optional[datetime] = None
    created_at: datetime
    class Config:
        from_attributes = True


# ── Rehearsal ─────────────────────────────────────────────────────────────

class RehearsalResponse(BaseModel):
    id: str
    simulated_balance_after: Optional[float] = None
    counterparty_verified: bool
    counterparty_exposure_increase: float
    is_reversible: bool
    policy_violations: Optional[str] = None
    consequence_summary: Optional[str] = None
    simulation_risk_score: int
    simulation_notes: Optional[str] = None
    safer_route_found: bool
    safer_route_counterparty_id: Optional[str] = None
    safer_route_counterparty_name: Optional[str] = None
    safer_route_account: Optional[str] = None
    original_objective: Optional[str] = None
    objective_preserved: bool
    safer_route_explanation: Optional[str] = None
    status: str
    created_at: datetime
    class Config:
        from_attributes = True


# ── Audit Log ─────────────────────────────────────────────────────────────

class AuditLogResponse(BaseModel):
    id: str
    transaction_id: Optional[str] = None
    event_type: str
    actor: str
    actor_type: str
    description: str
    details: Optional[str] = None
    decision: Optional[str] = None
    risk_level: Optional[str] = None
    created_at: datetime
    class Config:
        from_attributes = True


# ── Security Event ────────────────────────────────────────────────────────

class SecurityEventResponse(BaseModel):
    id: str
    agent_id: Optional[str] = None
    transaction_id: Optional[str] = None
    event_type: str
    severity: str
    title: str
    description: str
    details: Optional[str] = None
    status: str
    created_at: datetime
    class Config:
        from_attributes = True


# ── Policy ────────────────────────────────────────────────────────────────

class PolicyResponse(BaseModel):
    id: str
    name: str
    category: str
    description: Optional[str] = None
    param_type: str
    param_value: str
    param_unit: Optional[str] = None
    applies_to: str
    priority: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True

class PolicyUpdateRequest(BaseModel):
    param_value: Optional[str] = None
    is_active: Optional[bool] = None
    description: Optional[str] = None


# ── Dashboard ─────────────────────────────────────────────────────────────

class DashboardSummary(BaseModel):
    total_agents: int
    active_agents: int
    transactions_today: int
    transactions_evaluated: int
    transactions_restricted: int
    transactions_escalated: int
    aggregate_autonomy: float
    decision_distribution: dict
    recent_security_events: List[SecurityEventResponse]
    recent_transactions: List[TransactionResponse]
    high_risk_agents: List[AgentResponse]


# ── Simulation ────────────────────────────────────────────────────────────

class SimulationRequest(BaseModel):
    scenario: str  # normal, large, new_counterparty, prompt_injection, unsafe_route, unauthorized

class SimulationResponse(BaseModel):
    transaction: TransactionResponse
    message: str


# Forward reference updates
LoginResponse.model_rebuild()
AgentDetailResponse.model_rebuild()
TransactionDetailResponse.model_rebuild()
