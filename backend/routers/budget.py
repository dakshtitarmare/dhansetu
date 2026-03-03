"""
Budget & Insights Router
─────────────────────────
Monthly budget tracking, AI-powered spending predictions,
and smart financial insights.

AWS Integration (production):
  - DynamoDB: budget_db → PK=USER#{uid}, SK=BUDGET#{YYYY-MM}
  - Amazon Forecast: Train dataset per user → generate monthly predictions
  - Amazon Bedrock: Generate human-readable insights from spending data
"""
from fastapi import APIRouter
from datetime import datetime
from utils.data_store import budget_db, ai_insights_db, predictions_db, transactions_db, generate_id

router = APIRouter()


@router.get("/overview")
def get_budget_overview():
    """
    Returns full budget overview for the current month.
    Production: Query DynamoDB for current month's budget record.
    """
    categories_list = []
    total_spent = 0
    total_budget = budget_db["total_budget"]

    for cat, data in budget_db["categories"].items():
        spent = data["spent"]
        budget = data["budget"]
        pct = round((spent / budget) * 100, 1) if budget > 0 else 0
        total_spent += spent
        categories_list.append({
            "category": cat,
            "budget": budget,
            "spent": spent,
            "remaining": max(budget - spent, 0),
            "percentage": pct,
            "status": "over" if pct > 100 else "warning" if pct > 85 else "ok",
        })

    # Sort by percentage (most critical first)
    categories_list.sort(key=lambda x: x["percentage"], reverse=True)

    return {
        "month": budget_db["month"],
        "total_budget": total_budget,
        "total_spent": total_spent,
        "total_remaining": max(total_budget - total_spent, 0),
        "overall_percentage": round((total_spent / total_budget) * 100, 1),
        "categories": categories_list,
        "status": "warning" if total_spent / total_budget > 0.90 else "ok",
    }


@router.post("/set")
def set_budget(data: dict):
    """
    Update monthly budget limits per category.
    Production: Write to DynamoDB PK=USER#{uid} SK=BUDGET#{month}
    """
    category = data.get("category")
    amount = data.get("amount", 0)
    total_budget = data.get("total_budget")

    if total_budget:
        budget_db["total_budget"] = float(total_budget)

    if category and category in budget_db["categories"]:
        budget_db["categories"][category]["budget"] = float(amount)
        return {"success": True, "category": category, "new_budget": amount}

    if total_budget:
        return {"success": True, "total_budget": total_budget}

    return {"error": f"Category '{category}' not found"}


@router.get("/predictions")
def get_predictions():
    """
    AI-powered next-month spending predictions.
    Production: Amazon Forecast — CreatePredictor with transaction history dataset.
    Prototype: Returns pre-computed predictions with trend indicators.
    """
    return {
        "predictions": predictions_db,
        "forecast_period": "April 2026",
        "model": "Amazon Forecast (simulated for prototype)",
        "summary": {
            "predicted_total": sum(p["predicted_amount"] for p in predictions_db),
            "categories_at_risk": [p["category"] for p in predictions_db if p.get("alert")],
            "confidence": 0.83,
        },
    }


@router.get("/insights")
def get_ai_insights():
    """
    Smart AI insights based on spending patterns.
    Production: Amazon Bedrock prompt with last 30 days category spend data.

    Example Bedrock prompt used in production:
        'Based on this spending data: {data}, generate 4 actionable financial
         insights in 1-2 sentences each. Be specific to Indian context.
         Include amounts in ₹. Mention savings opportunities.'

    Prototype: Returns curated mock insights.
    """
    # Compute live insights from transactions
    food_spend = sum(t["amount"] for t in transactions_db if t.get("category") == "Food")
    suspicious_count = sum(1 for t in transactions_db if t.get("is_suspicious"))

    live_insights = list(ai_insights_db)  # Copy static insights

    # Inject live computed insight
    if food_spend > 5000:
        live_insights.insert(0, {
            "icon": "🍽️",
            "text": f"Your food spend this month is ₹{food_spend:,.0f}. "
                    "Ordering in 3 fewer times saves ~₹600.",
            "type": "warning",
        })

    return {
        "insights": live_insights[:5],
        "generated_at": datetime.now().isoformat(),
        "powered_by": "Amazon Bedrock Claude 3.5 (simulated for prototype)",
    }


@router.get("/monthly-comparison")
def get_monthly_comparison():
    """Compare current month vs last month spend by category."""
    current = {cat: data["spent"] for cat, data in budget_db["categories"].items()}
    # Simulated last month (slight variations)
    last_month = {cat: round(v * (0.85 + 0.30 * hash(cat) % 10 / 10), 2) for cat, v in current.items()}

    comparison = []
    for cat in current:
        curr = current[cat]
        prev = last_month[cat]
        change = curr - prev
        pct_change = round((change / prev) * 100, 1) if prev > 0 else 0
        comparison.append({
            "category": cat,
            "current_month": curr,
            "last_month": prev,
            "change": round(change, 2),
            "pct_change": pct_change,
            "trend": "up" if change > 0 else "down" if change < 0 else "stable",
        })

    return {
        "comparison": comparison,
        "total_current": sum(current.values()),
        "total_last": sum(last_month.values()),
        "net_change": round(sum(current.values()) - sum(last_month.values()), 2),
    }
