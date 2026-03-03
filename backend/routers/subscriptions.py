"""
Subscriptions Router — Leak Hunter
────────────────────────────────────
Manages recurring subscriptions, scans for hidden ones,
and provides AI-powered cancellation recommendations.

AWS Integration (production):
  - DynamoDB: subscriptions_db → table DhanSetu, SK=SUBSCRIPTION#{id}
  - Amazon Bedrock: AI recommendation on scan_email
  - Gmail OAuth: For real email scanning
"""
from fastapi import APIRouter
from datetime import datetime
from utils.data_store import subscriptions_db, ai_insights_db, generate_id

router = APIRouter()

# Known subscription patterns (used in email scan simulation)
KNOWN_SUBSCRIPTION_PATTERNS = [
    {"name": "Zomato Pro", "amount": 149, "logo": "🍔"},
    {"name": "Tata Play", "amount": 399, "logo": "📡"},
    {"name": "LinkedIn Premium", "amount": 1300, "logo": "💼"},
    {"name": "iCloud Storage", "amount": 75, "logo": "☁️"},
    {"name": "Adobe Creative Cloud", "amount": 1675, "logo": "🎨"},
]


@router.get("/")
def get_subscriptions(include_cancelled: bool = False):
    """Get all active subscriptions for the user."""
    subs = subscriptions_db
    if not include_cancelled:
        subs = [s for s in subs if s.get("active", True)]
    return subs


@router.get("/analysis")
def get_subscription_analysis():
    """
    AI-powered analysis: how much you can save by cancelling unused subs.
    Production: calls Amazon Bedrock with subscription usage data.
    """
    active = [s for s in subscriptions_db if s.get("active", True)]
    cancel_recommended = [s for s in active if s.get("recommendation") == "cancel"]
    keep_recommended = [s for s in active if s.get("recommendation") == "keep"]

    total_monthly = sum(s["amount"] for s in active)
    potential_savings_monthly = sum(s["amount"] for s in cancel_recommended)
    potential_savings_annual = potential_savings_monthly * 12

    return {
        "total_subscriptions": len(active),
        "total_monthly_cost": total_monthly,
        "total_annual_cost": total_monthly * 12,
        "cancel_recommended_count": len(cancel_recommended),
        "potential_monthly_savings": potential_savings_monthly,
        "potential_annual_savings": potential_savings_annual,
        "cancel_recommended": cancel_recommended,
        "keep_recommended": keep_recommended,
        "ai_summary": f"You can save ₹{potential_savings_annual:,.0f}/year by cancelling {len(cancel_recommended)} unused subscription(s). "
                      f"Detected {len([s for s in active if s['days_unused'] > 30])} subs unused for 30+ days.",
    }


@router.post("/scan-email")
def scan_email_for_subscriptions():
    """
    Scans Gmail inbox for subscription emails.
    Production: Uses Gmail OAuth + Amazon Comprehend NER to detect sub patterns.
    Prototype: Returns 2 simulated 'found' subscriptions from known patterns.
    """
    found = KNOWN_SUBSCRIPTION_PATTERNS[:2]
    newly_added = []
    for pattern in found:
        new_sub = {
            "id": generate_id("sub"),
            "name": pattern["name"],
            "amount": pattern["amount"],
            "renewal_date": "2026-03-28",
            "last_used": None,
            "days_unused": 90,
            "category": "Detected via Gmail Scan",
            "logo": pattern["logo"],
            "recommendation": "review",
            "active": True,
            "source": "email_scan",
        }
        # Add if not already tracked
        if not any(s["name"].lower() == new_sub["name"].lower() for s in subscriptions_db):
            subscriptions_db.append(new_sub)
            newly_added.append(new_sub)

    return {
        "scanned": True,
        "emails_scanned": 847,
        "newly_found": len(newly_added),
        "subscriptions_found": newly_added,
        "message": f"Found {len(newly_added)} hidden subscription(s) you may have forgotten!",
    }


@router.post("/{subscription_id}/cancel")
def cancel_subscription(subscription_id: str):
    """Mark a subscription as cancelled."""
    sub = next((s for s in subscriptions_db if s["id"] == subscription_id), None)
    if not sub:
        return {"error": "Subscription not found", "id": subscription_id}

    sub["active"] = False
    sub["cancelled_at"] = datetime.now().isoformat()
    monthly_saving = sub["amount"]

    return {
        "success": True,
        "subscription": sub["name"],
        "monthly_saving": monthly_saving,
        "annual_saving": monthly_saving * 12,
        "message": f"'{sub['name']}' cancelled. You save ₹{monthly_saving * 12:,.0f}/year! 🎉",
    }


@router.post("/cancel-all-unused")
def cancel_all_unused():
    """Cancel all subscriptions with recommendation='cancel'."""
    cancelled = []
    total_saved = 0
    for sub in subscriptions_db:
        if sub.get("recommendation") == "cancel" and sub.get("active", True):
            sub["active"] = False
            sub["cancelled_at"] = datetime.now().isoformat()
            cancelled.append(sub["name"])
            total_saved += sub["amount"]

    return {
        "success": True,
        "cancelled_count": len(cancelled),
        "cancelled_names": cancelled,
        "monthly_saving": total_saved,
        "annual_saving": total_saved * 12,
        "message": f"Cancelled {len(cancelled)} subscription(s). Saving ₹{total_saved * 12:,.0f}/year!",
    }
