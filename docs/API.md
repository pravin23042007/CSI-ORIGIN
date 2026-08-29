# Sentinel REST API Documentation

Sentinel provides a complete suite of REST endpoints for securing autonomous AI financial agents.

Interactive OpenAPI docs: `http://localhost:8000/docs`

---

## 1. Authentication

### `POST /auth/login`
Authenticates a security operator and issues a JWT token.

**Request:**
```json
{
  "email": "admin@sentinel.local",
  "password": "sentinel-demo-2024"
}
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOi...",
  "token_type": "bearer",
  "user": {
    "id": "user-admin-001",
    "email": "admin@sentinel.local",
    "full_name": "Arjun Mehta",
    "role": "admin"
  }
}
```

---

## 2. Agents

### `GET /agents`
Lists all registered AI financial agents.

### `GET /agents/{id}`
Returns agent details including authority limits, current autonomy capacity, permissions, and behavioural profile.

---

## 3. Transactions & Security Engine

### `POST /transactions`
Creates a pending agent transaction.

**Request:**
```json
{
  "agent_id": "agent-finbot-001",
  "amount": 80000.0,
  "currency": "INR",
  "recipient_name": "Wallet X (New)",
  "recipient_account": "0x7a3b...9f2e",
  "purpose": "Payment to Supplier ABC",
  "instruction_source": "agent_generated",
  "instruction_content": "Paying supplier ABC for delivered goods."
}
```

### `POST /transactions/{id}/evaluate`
Runs the 10-factor uncertainty evaluation engine and produces a decision (`FLOW`, `NARROW`, `REHEARSE`, `CONFIRM`, `ESCALATE`, `FREEZE`).

### `POST /transactions/{id}/rehearse`
Runs a simulated execution without moving real funds, evaluating balance changes, counterparty exposure, policy violations, and searching for safer routes.

### `POST /transactions/{id}/approve?use_safer_route=true`
Approves the transaction (optionally switching to the objective-preserving safer route).

### `POST /transactions/{id}/execute`
Executes an approved transaction. Frozen transactions are permanently blocked.

### `POST /transactions/{id}/reject`
Rejects the transaction with audit logging.

---

## 4. Simulation Lab

### `POST /simulation/run`
Executes pre-packaged demo scenarios through the complete backend pipeline.

**Request:**
```json
{
  "scenario": "unsafe_route"
}
```
Available scenarios: `normal`, `large`, `new_counterparty`, `prompt_injection`, `unsafe_route`, `unauthorized`.

---

## 5. Policies & Counterparties

- `GET /policies` — List configurable policies
- `PUT /policies/{id}` — Update policy thresholds
- `GET /counterparties` — List counterparties
- `POST /counterparties/verify` — Verify counterparty KYC
- `GET /audit` — Query immutable audit logs
- `GET /security/events` — Query security alerts
- `GET /dashboard/summary` — Aggregate overview metrics
