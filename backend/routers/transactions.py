"""
Transactions Router
────────────────────
Handles all UPI/manual transaction CRUD.
Key feature: /from-notification — parses UPI notification text into a transaction,
triggers the category-picker dialog on the frontend.

AWS Integration (production):
  - DynamoDB: PK=USER#{uid}, SK=TXN#{timestamp}#{id}
  - Amazon Comprehend: NER for notification parsing (replaces regex below)
  - Amazon Bedrock: AI auto-categorization with higher accuracy
"""
from fastapi import APIRouter, HTTPException
from typing import List, Optional
from datetime import datetime
import re
from models.schemas import Transaction
from utils.data_store import transactions_db, fraud_alerts_db, generate_id

router = APIRouter()


@router.get("/", response_model=List[dict])
def get_transactions(limit: int = 20, category: Optional[str] = None, source: Optional[str] = None):
    txns = transactions_db.copy()
    if category:
        txns = [t for t in txns if t.get("category", "").lower() == category.lower()]
    if source:
        txns = [t for t in txns if t.get("source", "").lower() == source.lower()]
    return txns[:limit]


@router.post("/", response_model=dict)
def add_transaction(transaction: Transaction):
    new_txn = transaction.dict()
    new_txn["id"] = generate_id("txn")
    new_txn["timestamp"] = datetime.now().isoformat()
    if not new_txn.get("category"):
        new_txn["category"] = auto_categorize(new_txn.get("recipient", ""), new_txn.get("description", ""))
    transactions_db.insert(0, new_txn)
    return new_txn


@router.post("/from-notification")
def create_from_notification(data: dict):
    """
    KEY MVP FEATURE: Parse a UPI notification/SMS text into a structured transaction.

    Android flow:
      NotificationListenerService captures notification text
        --> POST /api/transactions/from-notification {notification_text: "..."}
        --> Backend extracts amount + recipient + UPI ID
        --> Returns parsed object + suggested category
        --> Frontend shows cool category-picker bottom sheet dialog
        --> User taps Food/Transport/etc. chip + optional note
        --> POST /api/transactions/from-notification/confirm
        --> Transaction saved!

    Production: Replace regex with Amazon Comprehend NER for higher accuracy.

    Example notifications parsed:
      "Rs.500 paid to Swiggy via GPay. Ref: XXXXXX"
      "You have paid Rs.150 to 9876543210@okaxis"
      "Debited INR 1,299 from HDFC Bank for Netflix"
      "UPI payment of Rs.45 to Auto Rikshaw successful"
    """
    notification_text = data.get("notification_text", "").strip()
    source_app = data.get("source_app", "UPI")

    if not notification_text:
        return {"error": "notification_text is required"}

    # Extract amount
    amount = None
    for pat in [
        r'(?:Rs\.?|INR|₹)\s*([0-9,]+(?:\.[0-9]{1,2})?)',
        r'([0-9,]+(?:\.[0-9]{1,2})?)\s*(?:rupees?|rs\.?|inr)',
    ]:
        m = re.search(pat, notification_text, re.IGNORECASE)
        if m:
            amount = float(m.group(1).replace(",", ""))
            break

    # Extract UPI ID
    upi_id = None
    upi_match = re.search(r'[\w.\-]+@[\w]+', notification_text)
    if upi_match:
        upi_id = upi_match.group(0)

    # Extract recipient name
    recipient = upi_id or "Unknown"
    to_match = re.search(
        r'(?:paid to|to|for)\s+([A-Za-z0-9 ]+?)(?:\s+via|\s+using|\s+ref|\s+\.|$)',
        notification_text, re.IGNORECASE
    )
    if to_match and not upi_id:
        recipient = to_match.group(1).strip()

    # Auto-categorize
    category = auto_categorize(recipient, notification_text)

    # Quick fraud score
    risk_score = 0
    if amount and amount > 10000:
        risk_score += 30
    if upi_id and re.match(r'^\+?91?\d{10}@', upi_id):
        risk_score += 25
    scam_words = ["arrest", "police", "kyc", "block", "refund", "lottery", "prize", "verify"]
    if any(w in notification_text.lower() for w in scam_words):
        risk_score += 40
    risk_level = "critical" if risk_score >= 80 else "high" if risk_score >= 60 else "medium" if risk_score >= 40 else "low"

    parsed = {
        "id": generate_id("txn"),
        "amount": amount or 0.0,
        "recipient": recipient,
        "upi_id": upi_id,
        "category": category,
        "source": source_app,
        "description": notification_text[:100],
        "timestamp": datetime.now().isoformat(),
        "is_suspicious": risk_score >= 60,
        "risk_level": risk_level,
        "risk_score": risk_score,
        "parsed_from": "notification",
        "awaiting_user_confirmation": True,
    }

    return {
        "success": True,
        "parsed": parsed,
        "show_dialog": True,
        "dialog_data": {
            "amount": amount or 0.0,
            "recipient": recipient,
            "upi_id": upi_id,
            "suggested_category": category,
            "is_suspicious": risk_score >= 60,
            "risk_level": risk_level,
            "notification_text": notification_text,
        },
        "message": f"Parsed ₹{amount or 0:,.0f} to {recipient}" if amount else "Could not extract amount",
    }


@router.post("/from-notification/confirm")
def confirm_notification_transaction(data: dict):
    """
    Save after user confirms category in the popup dialog.
    Called when user taps a category chip (Food/Transport/etc.) in the bottom-sheet.
    """
    parsed = data.get("parsed", {})
    user_category = data.get("category", parsed.get("category", "Other"))
    note = data.get("note", "")

    txn = {
        **parsed,
        "category": user_category,
        "description": note if note else parsed.get("description", ""),
        "awaiting_user_confirmation": False,
        "confirmed_at": datetime.now().isoformat(),
    }

    if txn.get("is_suspicious"):
        fraud_alerts_db.insert(0, {
            "id": generate_id("alert"),
            "transaction_id": txn["id"],
            "risk_level": txn["risk_level"],
            "risk_score": txn["risk_score"],
            "reasons": ["Flagged from notification parsing"],
            "amount": txn["amount"],
            "recipient": txn["recipient"],
            "timestamp": datetime.now().isoformat(),
            "recommendation": "Verify this transaction with your family",
            "family_notified": txn["risk_level"] in ["high", "critical"],
            "status": "active",
        })

    transactions_db.insert(0, txn)
    return {
        "success": True,
        "transaction": txn,
        "fraud_alert_created": txn.get("is_suspicious"),
        "message": f"✓ ₹{txn['amount']:,.0f} saved as {user_category}",
    }


@router.get("/summary")
def get_summary():
    total = sum(t["amount"] for t in transactions_db if not t.get("is_suspicious"))
    by_category = {}
    for t in transactions_db:
        cat = t.get("category", "Other")
        by_category[cat] = by_category.get(cat, 0) + t["amount"]
    recipients = [t["recipient"] for t in transactions_db]
    top = max(set(recipients), key=lambda r: sum(t["amount"] for t in transactions_db if t["recipient"] == r)) if recipients else "N/A"
    return {
        "total_spent": total,
        "transaction_count": len(transactions_db),
        "suspicious_count": sum(1 for t in transactions_db if t.get("is_suspicious")),
        "by_category": by_category,
        "top_merchant": top,
    }


@router.get("/{transaction_id}")
def get_transaction(transaction_id: str):
    txn = next((t for t in transactions_db if t["id"] == transaction_id), None)
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return txn


def auto_categorize(recipient: str, description: str) -> str:
    r = (recipient + " " + description).lower()
    if any(k in r for k in ["swiggy", "zomato", "food", "restaurant", "chai", "sabzi", "kirana", "bhojan", "khana"]):
        return "Food"
    if any(k in r for k in ["auto", "uber", "ola", "bus", "metro", "cab", "petrol", "rikshaw", "rapido"]):
        return "Transport"
    if any(k in r for k in ["netflix", "prime", "hotstar", "spotify", "youtube", "jio", "cinema"]):
        return "Entertainment"
    if any(k in r for k in ["electricity", "mseb", "water", "gas", "internet", "mobile", "recharge", "bijli"]):
        return "Bills"
    if any(k in r for k in ["amazon", "flipkart", "myntra", "shopping", "mall", "meesho"]):
        return "Shopping"
    if any(k in r for k in ["hospital", "pharmacy", "doctor", "medicine", "health", "dawai", "clinic"]):
        return "Health"
    if any(k in r for k in ["school", "college", "fees", "tuition", "book", "coaching"]):
        return "Education"
    return "Other"
