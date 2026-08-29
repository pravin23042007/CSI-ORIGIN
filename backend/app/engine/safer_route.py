"""Safer route finder — the flagship feature.

Distinguishes INTENT from EXECUTION PATH.
When a transaction is suspicious but the objective appears legitimate,
finds a verified counterparty that can fulfil the same objective safely.

Example:
  Intent: "Pay Supplier ABC"
  Unsafe: ₹80,000 → Unverified Wallet X
  Safe:   ₹80,000 → Verified Supplier ABC bank account

  "Original objective preserved. Execution route modified for safety."
"""

from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.transaction import Transaction
from app.models.counterparty import Counterparty


# Keywords that help identify supplier/vendor relationships
SUPPLIER_KEYWORDS = ["supplier", "vendor", "provider", "contractor", "partner"]
PAYMENT_KEYWORDS = ["payment", "pay", "invoice", "bill", "fee", "charge", "settlement"]


def extract_intent(transaction: Transaction) -> dict:
    """Extract the business intent from transaction metadata."""
    purpose = (transaction.purpose or "").lower()
    description = (transaction.description or "").lower()
    recipient = (transaction.recipient_name or "").lower()
    combined = f"{purpose} {description} {recipient}"

    intent = {
        "raw_purpose": transaction.purpose,
        "recipient_name": transaction.recipient_name,
        "is_payment": any(kw in combined for kw in PAYMENT_KEYWORDS),
        "is_supplier_related": any(kw in combined for kw in SUPPLIER_KEYWORDS),
        "entity_name": None,
    }

    # Try to extract entity name from purpose/description
    # Pattern: "Pay Supplier ABC" or "Payment to XYZ Corp" or "Invoice from Vendor Q"
    for keyword in SUPPLIER_KEYWORDS + ["company", "corp", "ltd", "inc"]:
        if keyword in combined:
            # Extract the name portion
            parts = combined.split(keyword)
            if len(parts) > 1:
                name_part = parts[1].strip().strip(".,;:").strip()
                if name_part:
                    intent["entity_name"] = name_part.title()
                    break

    # Fallback: use recipient name as entity hint
    if not intent["entity_name"] and transaction.recipient_name:
        intent["entity_name"] = transaction.recipient_name

    return intent


def find_safer_route(
    db: Session,
    transaction: Transaction,
    current_counterparty: Optional[Counterparty],
) -> dict:
    """Search for a safer execution route that preserves the transaction's objective.
    
    Returns:
        dict with keys: found, counterparty_id, counterparty_name, account,
                        original_objective, objective_preserved, explanation
    """
    # If counterparty is already verified and approved, no safer route needed
    if current_counterparty and current_counterparty.verification_status == "verified" and current_counterparty.is_approved:
        return {
            "found": False,
            "original_objective": transaction.purpose,
            "objective_preserved": True,
            "explanation": "Current counterparty is already verified. No alternative route needed.",
        }

    intent = extract_intent(transaction)

    # Search for verified counterparties that match the intent
    candidates = db.query(Counterparty).filter(
        Counterparty.verification_status == "verified",
        Counterparty.is_approved == True,
        Counterparty.is_blocked == False,
    ).all()

    best_match = None
    best_score = 0

    for candidate in candidates:
        # Skip the current counterparty
        if current_counterparty and candidate.id == current_counterparty.id:
            continue

        score = 0
        cname = candidate.name.lower()
        ctype = candidate.counterparty_type.lower()

        # Name similarity
        if intent["entity_name"]:
            entity_lower = intent["entity_name"].lower()
            if entity_lower in cname or cname in entity_lower:
                score += 50
            elif any(word in cname for word in entity_lower.split() if len(word) > 3):
                score += 30

        # Type match
        if intent["is_supplier_related"] and ctype in ("supplier", "vendor"):
            score += 20

        # Recipient name match
        recipient_lower = (transaction.recipient_name or "").lower()
        if recipient_lower and (recipient_lower in cname or cname in recipient_lower):
            score += 40
        elif recipient_lower and any(word in cname for word in recipient_lower.split() if len(word) > 3):
            score += 25

        # History bonus (established relationships)
        if candidate.total_transactions > 5:
            score += 10
        if candidate.total_transactions > 20:
            score += 5

        # Low risk bonus
        if candidate.risk_level == "low":
            score += 10

        if score > best_score:
            best_score = score
            best_match = candidate

    if best_match and best_score >= 25:
        return {
            "found": True,
            "counterparty_id": best_match.id,
            "counterparty_name": best_match.name,
            "account": best_match.account_identifier or "Verified account on file",
            "original_objective": intent["raw_purpose"] or "Financial transaction",
            "objective_preserved": True,
            "explanation": (
                f"Original objective preserved. Execution route modified for safety. "
                f"Original route: {transaction.recipient_name} (unverified). "
                f"Safer route: {best_match.name} (verified, {best_match.total_transactions} prior transactions, "
                f"₹{best_match.total_volume:,.0f} historical volume). "
                f"Risk level: {best_match.risk_level}."
            ),
        }

    return {
        "found": False,
        "original_objective": intent["raw_purpose"] or "Financial transaction",
        "objective_preserved": False,
        "explanation": "No verified alternative counterparty found matching the transaction objective.",
    }
