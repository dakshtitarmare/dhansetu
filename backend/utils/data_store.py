"""
DhanSetu In-Memory Data Store
──────────────────────────────
Mock database used for prototype demo.
Replace all db_* variables with DynamoDB boto3 calls in production.
AWS config is loaded from config.py (fill in your credentials there).
"""
import uuid
from datetime import datetime, timedelta

# ── helpers ──────────────────────────────────────────────────────────────────

def generate_id(prefix: str = "id") -> str:
    return f"{prefix}_{uuid.uuid4().hex[:8]}"

def ts(days_ago: int = 0, hour: int = 12, minute: int = 0) -> str:
    d = datetime.now() - timedelta(days=days_ago)
    return d.replace(hour=hour, minute=minute, second=0).isoformat()

# ── transactions ──────────────────────────────────────────────────────────────

transactions_db: list = [
    {
        "id": "txn_001", "amount": 50000.0, "recipient": "+91-9999888877",
        "category": "Unknown", "source": "GPay", "description": "Transfer",
        "timestamp": ts(0, 23, 15), "is_suspicious": True, "risk_level": "critical",
        "risk_score": 95,
        "fraud_reasons": ["Large amount (25x avg)", "Unknown recipient (phone number)", "Unusual time (11 PM)", "Scam keyword detected"],
    },
    {
        "id": "txn_002", "amount": 1299.0, "recipient": "Burger King",
        "category": "Food", "source": "PhonePe", "description": "Dinner",
        "timestamp": ts(0, 20, 30), "is_suspicious": False, "risk_level": "low", "risk_score": 5,
    },
    {
        "id": "txn_003", "amount": 45.0, "recipient": "Auto Rikshaw",
        "category": "Transport", "source": "Manual", "description": "Auto college",
        "timestamp": ts(1, 9, 0), "is_suspicious": False, "risk_level": "low", "risk_score": 2,
    },
    {
        "id": "txn_004", "amount": 799.0, "recipient": "Netflix",
        "category": "Entertainment", "source": "GPay", "description": "Monthly sub",
        "timestamp": ts(2, 10, 0), "is_suspicious": False, "risk_level": "low", "risk_score": 0,
    },
    {
        "id": "txn_005", "amount": 2400.0, "recipient": "MSEB Electricity",
        "category": "Bills", "source": "PhonePe", "description": "Feb bill",
        "timestamp": ts(3, 11, 0), "is_suspicious": False, "risk_level": "low", "risk_score": 0,
    },
    {
        "id": "txn_006", "amount": 150.0, "recipient": "Swiggy",
        "category": "Food", "source": "GPay", "description": "Lunch",
        "timestamp": ts(3, 13, 30), "is_suspicious": False, "risk_level": "low", "risk_score": 0,
    },
    {
        "id": "txn_007", "amount": 5000.0, "recipient": "LIC Insurance",
        "category": "Health", "source": "Manual", "description": "Term plan EMI",
        "timestamp": ts(5, 10, 0), "is_suspicious": False, "risk_level": "low", "risk_score": 0,
    },
    {
        "id": "txn_008", "amount": 120.0, "recipient": "Ola",
        "category": "Transport", "source": "GPay", "description": "Cab to office",
        "timestamp": ts(6, 9, 15), "is_suspicious": False, "risk_level": "low", "risk_score": 0,
    },
]

# ── fraud alerts ──────────────────────────────────────────────────────────────

fraud_alerts_db: list = [
    {
        "id": "alert_001",
        "transaction_id": "txn_001",
        "risk_level": "critical",
        "risk_score": 95,
        "reasons": [
            "Amount ₹50,000 is 25x your average transaction",
            "Recipient is an unknown phone number (+91-9999888877)",
            "Transaction at 11:15 PM — unusual hour",
            "Scam keyword pattern matched",
        ],
        "amount": 50000.0,
        "recipient": "+91-9999888877",
        "timestamp": ts(0, 23, 15),
        "recommendation": "BLOCK immediately and call your family member",
        "family_notified": True,
        "status": "active",
    }
]

# ── subscriptions ─────────────────────────────────────────────────────────────

subscriptions_db: list = [
    {
        "id": "sub_001", "name": "Netflix", "amount": 799.0,
        "renewal_date": (datetime.now() + timedelta(days=3)).strftime("%Y-%m-%d"),
        "last_used": ts(0), "days_unused": 0, "category": "Entertainment",
        "logo": "🎬", "recommendation": "keep", "active": True,
    },
    {
        "id": "sub_002", "name": "Amazon Prime", "amount": 299.0,
        "renewal_date": (datetime.now() + timedelta(days=12)).strftime("%Y-%m-%d"),
        "last_used": ts(47), "days_unused": 47, "category": "Entertainment",
        "logo": "📦", "recommendation": "cancel", "active": True,
    },
    {
        "id": "sub_003", "name": "Spotify", "amount": 119.0,
        "renewal_date": (datetime.now() + timedelta(days=8)).strftime("%Y-%m-%d"),
        "last_used": ts(0), "days_unused": 0, "category": "Music",
        "logo": "🎵", "recommendation": "keep", "active": True,
    },
    {
        "id": "sub_004", "name": "Hotstar", "amount": 299.0,
        "renewal_date": (datetime.now() + timedelta(days=20)).strftime("%Y-%m-%d"),
        "last_used": ts(38), "days_unused": 38, "category": "Entertainment",
        "logo": "⭐", "recommendation": "cancel", "active": True,
    },
    {
        "id": "sub_005", "name": "JioCinema", "amount": 29.0,
        "renewal_date": (datetime.now() + timedelta(days=15)).strftime("%Y-%m-%d"),
        "last_used": ts(5), "days_unused": 5, "category": "Entertainment",
        "logo": "📱", "recommendation": "keep", "active": True,
    },
    {
        "id": "sub_006", "name": "YouTube Premium", "amount": 129.0,
        "renewal_date": (datetime.now() + timedelta(days=25)).strftime("%Y-%m-%d"),
        "last_used": ts(0), "days_unused": 0, "category": "Entertainment",
        "logo": "▶️", "recommendation": "keep", "active": True,
    },
]

# ── family members ────────────────────────────────────────────────────────────

family_db: list = [
    {
        "id": "mem_001", "name": "Papa", "relation": "Father",
        "phone": "+91-98765-43210", "is_verified": True, "is_elderly": True,
        "last_active": ts(0, 23, 14), "avatar": "👴",
        "alert_status": "danger",
        "monthly_spend": 52400.0,
    },
    {
        "id": "mem_002", "name": "Mummy", "relation": "Mother",
        "phone": "+91-98765-43211", "is_verified": True, "is_elderly": True,
        "last_active": ts(0, 18, 30), "avatar": "👵",
        "alert_status": "safe",
        "monthly_spend": 8200.0,
    },
    {
        "id": "mem_003", "name": "Riya", "relation": "Sister",
        "phone": "+91-98765-43212", "is_verified": True, "is_elderly": False,
        "last_active": ts(1, 10, 0), "avatar": "👧",
        "alert_status": "away",
        "monthly_spend": 6100.0,
    },
]

family_activity_db: list = [
    {
        "id": "act_001", "actor": "Papa", "action": "attempted suspicious transfer",
        "amount": 50000, "timestamp": ts(0, 23, 15), "type": "danger",
        "description": "Transfer to unknown number blocked by Vitt-Rakshak",
    },
    {
        "id": "act_002", "actor": "Riya", "action": "paid electricity bill",
        "amount": 2400, "timestamp": ts(1, 11, 0), "type": "info",
        "description": "Beta ne bijli ka bill bhar diya hai ✓",
    },
    {
        "id": "act_003", "actor": "Mummy", "action": "groceries from BigBazaar",
        "amount": 1850, "timestamp": ts(2, 16, 30), "type": "normal",
        "description": "Regular grocery shopping",
    },
]

bill_notifications_db: list = [
    {
        "id": "bill_001", "icon": "⚡", "name": "Electricity (MSEB)",
        "amount": 2400, "due_date": (datetime.now() + timedelta(days=5)).strftime("%Y-%m-%d"),
        "hint_hindi": "बिजली का बिल आया है — ₹2,400", "paid_by": None,
    },
    {
        "id": "bill_002", "icon": "📱", "name": "Jio Recharge",
        "amount": 349, "due_date": (datetime.now() + timedelta(days=2)).strftime("%Y-%m-%d"),
        "hint_hindi": "जियो रिचार्ज खत्म होने वाला है", "paid_by": "Riya",
    },
]

# ── udhaar ────────────────────────────────────────────────────────────────────

udhaar_db: list = [
    {
        "id": "ud_001", "person_name": "Raj Bhai", "amount": 500.0,
        "direction": "lent", "date": ts(15), "description": "Canteen lunch",
        "is_settled": False, "whatsapp_reminded": False,
    },
    {
        "id": "ud_002", "person_name": "Priya", "amount": 1200.0,
        "direction": "lent", "date": ts(30), "description": "Movie tickets split",
        "is_settled": False, "whatsapp_reminded": True,
    },
    {
        "id": "ud_003", "person_name": "Aman Bhaiya", "amount": 800.0,
        "direction": "borrowed", "date": ts(5), "description": "Emergency cash",
        "is_settled": False, "whatsapp_reminded": False,
    },
    {
        "id": "ud_004", "person_name": "Sneha", "amount": 250.0,
        "direction": "lent", "date": ts(60), "description": "Stationery",
        "is_settled": True, "whatsapp_reminded": False,
    },
]

# ── budget ────────────────────────────────────────────────────────────────────

budget_db: dict = {
    "month": datetime.now().strftime("%B %Y"),
    "total_budget": 35000.0,
    "categories": {
        "Food":          {"budget": 8000.0,  "spent": 7450.0},
        "Transport":     {"budget": 3000.0,  "spent": 2100.0},
        "Entertainment": {"budget": 2000.0,  "spent": 2398.0},
        "Bills":         {"budget": 6000.0,  "spent": 4750.0},
        "Shopping":      {"budget": 5000.0,  "spent": 3200.0},
        "Health":        {"budget": 5000.0,  "spent": 5000.0},
        "Education":     {"budget": 3000.0,  "spent": 1850.0},
        "Other":         {"budget": 3000.0,  "spent": 5702.0},
    }
}

ai_insights_db: list = [
    {"icon": "🍔", "text": "Food spend is ₹450 above weekly pace. Cooking at home 2 extra days saves ~₹900/month.", "type": "warning"},
    {"icon": "📺", "text": "You haven't used Amazon Prime in 47 days. Cancel to save ₹3,588/year.", "type": "action"},
    {"icon": "🛡️", "text": "Vitt-Rakshak blocked ₹50,000 scam attempt on Papa's account.", "type": "success"},
    {"icon": "📈", "text": "Your savings rate improved 12% vs last month. Keep it up!", "type": "info"},
]

predictions_db: list = [
    {"category": "Food",          "predicted_amount": 8200.0,  "current_amount": 7450.0,  "trend": "up",     "alert": "Trending above budget"},
    {"category": "Transport",     "predicted_amount": 2800.0,  "current_amount": 2100.0,  "trend": "stable", "alert": None},
    {"category": "Entertainment", "predicted_amount": 1900.0,  "current_amount": 2398.0,  "trend": "down",   "alert": "Over-budget! Cancel unused subs"},
    {"category": "Bills",         "predicted_amount": 5200.0,  "current_amount": 4750.0,  "trend": "up",     "alert": "Electricity bill due in 5 days"},
    {"category": "Shopping",      "predicted_amount": 3000.0,  "current_amount": 3200.0,  "trend": "stable", "alert": None},
    {"category": "Health",        "predicted_amount": 5000.0,  "current_amount": 5000.0,  "trend": "stable", "alert": None},
]

# ── tax ───────────────────────────────────────────────────────────────────────

tax_db: list = [
    {
        "section": "80C", "description": "LIC, PPF, ELSS, EPF",
        "amount_eligible": 92000.0, "max_deduction": 150000.0,
        "potential_saving": 28800.0, "category": "Investment",
        "transactions_linked": ["txn_007"],
    },
    {
        "section": "80D", "description": "Health Insurance Premium",
        "amount_eligible": 0.0, "max_deduction": 25000.0,
        "potential_saving": 7500.0, "category": "Insurance",
        "transactions_linked": [],
    },
    {
        "section": "HRA", "description": "House Rent Allowance",
        "amount_eligible": 18000.0, "max_deduction": 18000.0,
        "potential_saving": 3300.0, "category": "Housing",
        "transactions_linked": [],
    },
]

# ── voice history ─────────────────────────────────────────────────────────────

voice_history_db: list = [
    {
        "id": "voice_001",
        "transcript": "pachaas rupay auto ke diye",
        "parsed": {"amount": 50, "category": "Transport", "description": "Auto fare", "payment_mode": "Cash"},
        "confidence": 0.96, "timestamp": ts(1, 9, 0), "added_to_transactions": True,
    },
    {
        "id": "voice_002",
        "transcript": "do sau rupay medicine liye pharmacy se",
        "parsed": {"amount": 200, "category": "Health", "description": "Medicine from pharmacy", "payment_mode": "Cash"},
        "confidence": 0.94, "timestamp": ts(2, 18, 30), "added_to_transactions": True,
    },
]
