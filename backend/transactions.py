from fastapi import APIRouter, HTTPException
from typing import List, Optional
from datetime import datetime
import sys
sys.path.append('..')
from models.schemas import Transaction
from utils.data_store import transactions_db, generate_id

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
    new_txn["id"] = generate_id()
    new_txn["timestamp"] = datetime.now().isoformat()
    if not new_txn.get("category"):
        new_txn["category"] = auto_categorize(new_txn.get("recipient", ""), new_txn.get("description", ""))
    transactions_db.insert(0, new_txn)
    return new_txn

@router.get("/summary")
def get_summary():
    total = sum(t["amount"] for t in transactions_db if not t.get("is_suspicious"))
    by_category = {}
    for t in transactions_db:
        cat = t.get("category", "Other")
        by_category[cat] = by_category.get(cat, 0) + t["amount"]
    return {
        "total_spent": total,
        "transaction_count": len(transactions_db),
        "suspicious_count": sum(1 for t in transactions_db if t.get("is_suspicious")),
        "by_category": by_category,
        "top_merchant": max(set(t["recipient"] for t in transactions_db), key=lambda r: sum(t["amount"] for t in transactions_db if t["recipient"] == r))
    }

@router.get("/{transaction_id}")
def get_transaction(transaction_id: str):
    txn = next((t for t in transactions_db if t["id"] == transaction_id), None)
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return txn

def auto_categorize(recipient: str, description: str) -> str:
    r = (recipient + " " + description).lower()
    if any(k in r for k in ["swiggy", "zomato", "food", "restaurant", "chai", "sabzi", "kirana"]):
        return "Food"
    if any(k in r for k in ["auto", "uber", "ola", "bus", "metro", "cab", "petrol"]):
        return "Transport"
    if any(k in r for k in ["netflix", "prime", "hotstar", "spotify", "youtube", "jio"]):
        return "Entertainment"
    if any(k in r for k in ["electricity", "mseb", "water", "gas", "internet", "mobile", "recharge"]):
        return "Bills"
    if any(k in r for k in ["amazon", "flipkart", "myntra", "shopping", "mall"]):
        return "Shopping"
    if any(k in r for k in ["hospital", "pharmacy", "doctor", "medicine", "health"]):
        return "Health"
    return "Other"
