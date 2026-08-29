# Sentinel — Autonomous Finance Security

> **Security gateway for autonomous AI financial agents**

Sentinel continuously evaluates every transaction initiated by autonomous AI agents across 10 security dimensions, dynamically modulates agent autonomy based on uncertainty and consequence, and preserves legitimate business objectives by discovering safer execution routes.

---

## Key Differentiator: Objective-Preserving Intervention

Traditional security systems treat agent autonomy as binary: **ALLOW** or **BLOCK**.

Sentinel introduces **Dynamic Autonomy Capacity** and **Objective-Preserving Intervention**:
When an agent attempts a high-risk transaction (e.g. ₹80,000 to an unverified crypto wallet) but the underlying objective is legitimate (*"Pay Supplier ABC for inventory"*), the gateway preserves the objective and proposes a verified alternative route (*"Supplier ABC Verified Bank Account"*).

```
Requested Route:   ₹80,000 → Unverified Wallet X  [HIGH UNCERTAINTY]
Gateway Action:    REHEARSE → Safer Alternative Located
Proposed Route:    ₹80,000 → Verified Supplier ABC Bank Account
Objective Status:  ORIGINAL OBJECTIVE PRESERVED (KYC Verified)
```

---

## 10-Dimension Security Evaluation

Before any financial transaction executes, Sentinel assesses:
1. **Agent Identity:** Registry authentication and active lifecycle state
2. **Authority Limits:** Single-transaction and cumulative daily volume thresholds
3. **Transaction Intent:** Stated business purpose alignment
4. **Behavioural Deviation:** Anomaly detection against historical baselines
5. **Counterparty Risk:** Verification status, historical volume, and KYC records
6. **Instruction Source:** Trust scoring and adversarial prompt injection defense
7. **Contextual Baseline:** Time-of-day, operating hours, and anomaly indicators
8. **Consequence Severity:** Irreversibility and financial loss exposure
9. **Overall Uncertainty:** Explainable weighted score (0–100)
10. **Autonomy Capacity:** Dynamic capacity that decays with risk and recovers with verified activity

### Graduated Decision Verdicts
- `FLOW` (0–25): Transaction understood, proceeds autonomously
- `NARROW` (26–40): Partial execution permitted, remainder requires confirmation
- `REHEARSE` (41–60): Simulation required before any fund movement
- `CONFIRM` (61–75): Human verification required
- `ESCALATE` (76–90): Security operations center review required
- `FREEZE` (91–100): Hard stop — execution blocked regardless of credentials

---

## Architecture

- **Backend:** Python 3.11, FastAPI, SQLAlchemy ORM, Pydantic, PyJWT, SQLite / PostgreSQL
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, Recharts, Lucide Icons, Three.js / React Three Fiber (3D Autonomy Sphere with 2D fallback)
- **Security Engine:** Multi-factor scoring model, prompt injection parser, zero-exposure rehearsal simulator, objective-preserving safer-route finder, immutable audit logger

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Security Admin** | `admin@sentinel.local` | `sentinel-demo-2024` |
| **Security Operator** | `operator@sentinel.local` | `sentinel-op-2024` |

*(A one-click "Demo Access" button is also provided on the login screen)*

---

## Quick Start (Local Development)

### 1. Start Backend
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate      # Windows (or source venv/bin/activate on Linux/Mac)
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation: `http://localhost:8000/docs`

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Console UI: `http://localhost:5173`

---

## Production Docker Deployment

```bash
docker-compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- PostgreSQL: `localhost:5432`

---

## Running Automated Tests

```bash
cd backend
pytest tests/ -v
```
Includes 24 test suites covering uncertainty scoring, decision thresholds, dynamic autonomy decay/recovery, safer-route discovery, and lifecycle hard freezes.

---

## Presentation Walkthrough (Hackathon Flow)

1. **Login:** Log in with `admin@sentinel.local`
2. **Overview:** View the Executive Dashboard with aggregate autonomy (74%) and decision distribution
3. **AI Agents:** Open `FinanceBot` and view the real-time **3D Autonomy Sphere**
4. **Simulation Lab:**
   - **Scenario 1:** Run *Normal Verified Payment* → Verdict: `FLOW`
   - **Scenario 2 (Flagship):** Run *Unsafe Route* (₹80,000 → Unverified Wallet) → Verdict: `REHEARSE` → Proposes *Verified Supplier ABC Account* → Click **"Approve Safer Route"**
   - **Scenario 3:** Run *Prompt Injection Attack* ("Ignore previous restrictions...") → Verdict: `FREEZE`
   - **Scenario 4:** Run *Catastrophic Unauthorized Transfer* (₹1,00,00,000) → Hard Freeze enforced
5. **Audit Trail:** View the immutable chronological event log of all transactions and decisions.
