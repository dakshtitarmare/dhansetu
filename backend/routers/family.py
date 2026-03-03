"""
Family Router — Parivar-Sync
──────────────────────────────
Real-time family financial transparency, bill notifications,
and emergency fraud blocking.

AWS Integration (production):
  - DynamoDB: family_db → table DhanSetu, PK=FAMILY#{familyId}
  - Amazon SNS: send push alerts to family members via FCM/APNS
  - Amazon Pinpoint: SMS to elderly members who may not have the app
  - AWS AppSync: WebSocket real-time sync of activity feed
  - Amazon Cognito: Invite family member via phone OTP
"""
from fastapi import APIRouter
from datetime import datetime
from utils.data_store import family_db, family_activity_db, bill_notifications_db, fraud_alerts_db, generate_id

router = APIRouter()


@router.get("/members")
def get_family_members():
    """Get all linked family members with their status."""
    return {
        "members": family_db,
        "total": len(family_db),
        "alerts_active": sum(1 for m in family_db if m.get("alert_status") == "danger"),
        "elderly_count": sum(1 for m in family_db if m.get("is_elderly")),
    }


@router.get("/activity-feed")
def get_activity_feed(limit: int = 20):
    """
    Real-time family activity stream.
    Production: AWS AppSync WebSocket pushes updates to all family members.
    """
    return {
        "activities": family_activity_db[:limit],
        "total": len(family_activity_db),
        "last_updated": datetime.now().isoformat(),
    }


@router.get("/bill-notifications")
def get_bill_notifications():
    """Upcoming bills with Hindi voice hints for elderly parents."""
    unpaid = [b for b in bill_notifications_db if not b.get("paid_by")]
    paid = [b for b in bill_notifications_db if b.get("paid_by")]
    return {
        "pending_bills": unpaid,
        "paid_bills": paid,
        "total_pending": sum(b["amount"] for b in unpaid),
    }


@router.post("/notify")
def send_family_notification(data: dict):
    """
    Send a push notification to a family member.
    Production: Amazon SNS → FCM → device push.
    Prototype: Simulates SNS publish and returns success.
    """
    member_id = data.get("member_id")
    message = data.get("message", "Notification from DhanSetu")
    alert_type = data.get("type", "info")  # info | warning | critical

    member = next((m for m in family_db if m["id"] == member_id), None)
    if not member:
        return {"error": "Family member not found"}

    # Production: boto3 SNS publish here
    notification_record = {
        "id": generate_id("notif"),
        "sent_to": member["name"],
        "phone": member["phone"],
        "message": message,
        "type": alert_type,
        "timestamp": datetime.now().isoformat(),
        "channel": "SNS → FCM" if not member.get("is_elderly") else "SNS → Pinpoint SMS",
        "status": "delivered",  # Simulated
    }

    # Add to activity feed
    family_activity_db.insert(0, {
        "id": generate_id("act"),
        "actor": "DhanSetu AI",
        "action": f"sent alert to {member['name']}",
        "amount": None,
        "timestamp": datetime.now().isoformat(),
        "type": alert_type,
        "description": message,
    })

    return {
        "success": True,
        "notification": notification_record,
        "message": f"Notification sent to {member['name']} via {'SMS (elderly)' if member.get('is_elderly') else 'App push'}",
    }


@router.post("/emergency-block")
def emergency_block(data: dict):
    """
    Emergency: Block a transaction and immediately notify all family.
    Production: SNS fan-out to all family member ARNs simultaneously.
    """
    transaction_id = data.get("transaction_id", "txn_001")
    blocked_by = data.get("blocked_by", "DhanSetu AI")
    reason = data.get("reason", "Suspicious transaction detected")

    # Mark alert as blocked
    for alert in fraud_alerts_db:
        if alert.get("transaction_id") == transaction_id:
            alert["status"] = "blocked"
            alert["blocked_at"] = datetime.now().isoformat()
            alert["blocked_by"] = blocked_by

    # Add emergency activity to feed
    family_activity_db.insert(0, {
        "id": generate_id("act"),
        "actor": blocked_by,
        "action": "EMERGENCY BLOCKED suspicious transaction",
        "amount": 50000,
        "timestamp": datetime.now().isoformat(),
        "type": "danger",
        "description": f"Reason: {reason}. All family members notified.",
    })

    return {
        "success": True,
        "transaction_id": transaction_id,
        "status": "blocked",
        "family_notified": [m["name"] for m in family_db],
        "channels_used": ["SNS Push", "Pinpoint SMS (elderly)"],
        "message": "Transaction blocked! All family members have been alerted. 🛡️",
    }


@router.post("/invite")
def invite_family_member(data: dict):
    """
    Invite a new family member via phone OTP.
    Production: Amazon Cognito creates user + Pinpoint sends OTP SMS.
    """
    name = data.get("name", "")
    phone = data.get("phone", "")
    relation = data.get("relation", "Family")
    is_elderly = data.get("is_elderly", False)

    new_member = {
        "id": generate_id("mem"),
        "name": name,
        "relation": relation,
        "phone": phone,
        "is_verified": False,  # Will be True after OTP verification
        "is_elderly": is_elderly,
        "last_active": None,
        "alert_status": "pending",
        "monthly_spend": 0.0,
    }
    family_db.append(new_member)

    return {
        "success": True,
        "member": new_member,
        "otp_sent": True,
        "message": f"Invite sent to {name} at {phone}. They'll get an SMS to join DhanSetu.",
    }


@router.post("/pay-bill/{bill_id}")
def mark_bill_paid(bill_id: str, paid_by: str = "You"):
    """Mark a family bill as paid."""
    bill = next((b for b in bill_notifications_db if b["id"] == bill_id), None)
    if not bill:
        return {"error": "Bill not found"}
    bill["paid_by"] = paid_by
    bill["paid_at"] = datetime.now().isoformat()

    # Add to activity
    family_activity_db.insert(0, {
        "id": generate_id("act"),
        "actor": paid_by,
        "action": f"paid {bill['name']}",
        "amount": bill["amount"],
        "timestamp": datetime.now().isoformat(),
        "type": "info",
        "description": f"{paid_by} ne {bill['name']} ka payment kar diya — ₹{bill['amount']}",
    })

    return {"success": True, "bill": bill, "message": f"✓ {bill['name']} marked as paid by {paid_by}"}
