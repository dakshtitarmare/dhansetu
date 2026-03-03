"""
Udhaar Tracker Router
──────────────────────
Track money lent to and borrowed from friends/family.
Send WhatsApp reminders automatically.

AWS Integration (production):
  - DynamoDB: udhaar_db → PK=USER#{uid}, SK=UDHAAR#{id}
  - Amazon Pinpoint: WhatsApp Business API channel for reminders
"""
from fastapi import APIRouter
from datetime import datetime
from utils.data_store import udhaar_db, generate_id

router = APIRouter()


@router.get("/")
def get_udhaar_entries(include_settled: bool = False):
    """Get all udhaar entries. Optionally include settled ones."""
    entries = udhaar_db if include_settled else [e for e in udhaar_db if not e.get("is_settled")]
    lent = [e for e in entries if e.get("direction") == "lent"]
    borrowed = [e for e in entries if e.get("direction") == "borrowed"]
    return {
        "entries": entries,
        "lent": lent,
        "borrowed": borrowed,
        "total_lent": round(sum(e["amount"] for e in lent), 2),
        "total_borrowed": round(sum(e["amount"] for e in borrowed), 2),
        "net_receivable": round(
            sum(e["amount"] for e in lent) - sum(e["amount"] for e in borrowed), 2
        ),
    }


@router.post("/add")
def add_udhaar(data: dict):
    """Add a new udhaar (lent or borrowed) entry."""
    person_name = data.get("person_name", "").strip()
    amount = float(data.get("amount", 0))
    direction = data.get("direction", "lent")  # "lent" or "borrowed"
    description = data.get("description", "")

    if not person_name or amount <= 0:
        return {"error": "person_name and amount are required"}

    new_entry = {
        "id": generate_id("ud"),
        "person_name": person_name,
        "amount": amount,
        "direction": direction,
        "date": datetime.now().isoformat(),
        "description": description,
        "is_settled": False,
        "whatsapp_reminded": False,
    }
    udhaar_db.insert(0, new_entry)
    return {
        "success": True,
        "entry": new_entry,
        "message": f"{'Lent' if direction == 'lent' else 'Borrowed'} ₹{amount:,.0f} {'to' if direction == 'lent' else 'from'} {person_name} tracked!",
    }


@router.post("/{entry_id}/settle")
def settle_udhaar(entry_id: str):
    """Mark an udhaar entry as settled."""
    entry = next((e for e in udhaar_db if e["id"] == entry_id), None)
    if not entry:
        return {"error": "Entry not found"}

    entry["is_settled"] = True
    entry["settled_at"] = datetime.now().isoformat()
    return {
        "success": True,
        "entry": entry,
        "message": f"₹{entry['amount']:,.0f} settled with {entry['person_name']}! 🎉",
    }


@router.post("/{entry_id}/remind")
def send_udhaar_reminder(entry_id: str):
    """
    Send a WhatsApp reminder to the person who owes you money.
    Production: Amazon Pinpoint WhatsApp Business API channel.
    Message template: "Hi {name}! Just a friendly reminder about the ₹{amount}
                       from {date}. DhanSetu — दोस्ती बनाए रखो 😊"
    Prototype: Simulates the WhatsApp send and marks as reminded.
    """
    entry = next((e for e in udhaar_db if e["id"] == entry_id), None)
    if not entry:
        return {"error": "Entry not found"}

    if entry.get("is_settled"):
        return {"error": "This entry is already settled"}

    if entry.get("direction") != "lent":
        return {"error": "You can only remind people who owe you money"}

    entry["whatsapp_reminded"] = True
    entry["last_reminded_at"] = datetime.now().isoformat()

    whatsapp_msg = (
        f"Hi {entry['person_name']}! 😊 Just a friendly reminder — "
        f"you owe me ₹{entry['amount']:,.0f} "
        f"({entry.get('description', 'from earlier')}). "
        f"Please settle when convenient. Thanks! — via DhanSetu 🌉"
    )

    return {
        "success": True,
        "whatsapp_sent": True,
        "message_preview": whatsapp_msg,
        "channel": "Amazon Pinpoint → WhatsApp Business API (simulated)",
        "entry": entry,
    }


@router.delete("/{entry_id}")
def delete_udhaar(entry_id: str):
    """Delete an udhaar entry."""
    global udhaar_db
    entry = next((e for e in udhaar_db if e["id"] == entry_id), None)
    if not entry:
        return {"error": "Entry not found"}
    udhaar_db = [e for e in udhaar_db if e["id"] != entry_id]
    return {"success": True, "message": "Entry deleted"}
