/* ── Types for the Sentinel application ────────────────────────────────── */

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Agent {
  id: string;
  name: string;
  agent_type: string;
  owner: string;
  status: string;
  description?: string;
  max_single_transaction: number;
  max_daily_transaction: number;
  daily_used: number;
  max_autonomy: number;
  current_autonomy: number;
  risk_state: string;
  created_at: string;
  last_activity?: string;
  is_active: boolean;
}

export interface AutonomyStatus {
  current: number;
  maximum: number;
  percentage: number;
  level: string;
  risk_state: string;
  description: string;
}

export interface Permission {
  id: string;
  permission_type: string;
  value: string;
  description?: string;
}

export interface BehaviourProfile {
  avg_transaction_amount: number;
  max_historical_amount: number;
  avg_daily_transactions: number;
  typical_counterparty_count: number;
  typical_hours_start: number;
  typical_hours_end: number;
  consecutive_normal_transactions: number;
  total_evaluated_transactions: number;
  total_flagged_transactions: number;
}

export interface Counterparty {
  id: string;
  name: string;
  counterparty_type: string;
  account_identifier?: string;
  verification_status: string;
  risk_level: string;
  risk_score: number;
  total_transactions: number;
  total_volume: number;
  last_transaction_at?: string;
  is_approved: boolean;
  is_blocked: boolean;
  notes?: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  agent_id: string;
  counterparty_id?: string;
  amount: number;
  currency: string;
  recipient_name: string;
  recipient_account?: string;
  purpose: string;
  description?: string;
  instruction_source: string;
  instruction_content?: string;
  status: string;
  decision?: string;
  uncertainty_score?: number;
  safer_route_available?: string;
  safer_route_description?: string;
  original_objective?: string;
  narrowed_amount?: number;
  remaining_amount?: number;
  created_at: string;
  evaluated_at?: string;
  decided_at?: string;
  executed_at?: string;
  agent_name?: string;
  counterparty_name?: string;
}

export interface RiskAssessment {
  identity_score: number;
  identity_status: string;
  identity_detail?: string;
  authority_score: number;
  authority_status: string;
  authority_detail?: string;
  intent_score: number;
  intent_status: string;
  intent_detail?: string;
  behaviour_score: number;
  behaviour_status: string;
  behaviour_detail?: string;
  counterparty_score: number;
  counterparty_status: string;
  counterparty_detail?: string;
  instruction_score: number;
  instruction_status: string;
  instruction_detail?: string;
  context_score: number;
  context_status: string;
  context_detail?: string;
  consequence_score: number;
  consequence_status: string;
  consequence_detail?: string;
  total_uncertainty: number;
  autonomy_consumed: number;
}

export interface SecurityDecision {
  id: string;
  decision: string;
  uncertainty_score: number;
  autonomy_at_decision?: number;
  primary_reason: string;
  contributing_factors?: string;
  recommendation?: string;
  allowed_amount?: number;
  requires_confirmation_for?: number;
  resolved_by?: string;
  resolution?: string;
  resolved_at?: string;
  created_at: string;
}

export interface Rehearsal {
  id: string;
  simulated_balance_after?: number;
  counterparty_verified: boolean;
  counterparty_exposure_increase: number;
  is_reversible: boolean;
  policy_violations?: string;
  consequence_summary?: string;
  simulation_risk_score: number;
  simulation_notes?: string;
  safer_route_found: boolean;
  safer_route_counterparty_id?: string;
  safer_route_counterparty_name?: string;
  safer_route_account?: string;
  original_objective?: string;
  objective_preserved: boolean;
  safer_route_explanation?: string;
  status: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  transaction_id?: string;
  event_type: string;
  actor: string;
  actor_type: string;
  description: string;
  details?: string;
  decision?: string;
  risk_level?: string;
  created_at: string;
}

export interface SecurityEvent {
  id: string;
  agent_id?: string;
  transaction_id?: string;
  event_type: string;
  severity: string;
  title: string;
  description: string;
  details?: string;
  status: string;
  created_at: string;
}

export interface Policy {
  id: string;
  name: string;
  category: string;
  description?: string;
  param_type: string;
  param_value: string;
  param_unit?: string;
  applies_to: string;
  priority: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DashboardSummary {
  total_agents: number;
  active_agents: number;
  transactions_today: number;
  transactions_evaluated: number;
  transactions_restricted: number;
  transactions_escalated: number;
  aggregate_autonomy: number;
  decision_distribution: Record<string, number>;
  decision_distribution_pct: Record<string, number>;
  recent_security_events: SecurityEvent[];
  recent_transactions: Transaction[];
  high_risk_agents: Agent[];
}

export interface TransactionDetail {
  transaction: Transaction;
  risk_assessment?: RiskAssessment;
  security_decision?: SecurityDecision;
  rehearsal?: Rehearsal;
  audit_logs: AuditLog[];
}

export type Decision = 'FLOW' | 'NARROW' | 'REHEARSE' | 'CONFIRM' | 'ESCALATE' | 'FREEZE';
