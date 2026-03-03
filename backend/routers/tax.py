"""
Tax Insights Router
────────────────────
Extracts tax-saving opportunities from categorized transactions.
Tracks 80C, 80D, HRA, 80G deductions.

AWS Integration (production):
  - DynamoDB: tax_db → PK=USER#{uid}, SK=TAX#{year}#{section}
  - Amazon Bedrock: Generate personalized tax-saving recommendations
  - Amazon S3: Store generated tax summary PDF reports
"""
from fastapi import APIRouter
from datetime import datetime
from utils.data_store import tax_db, transactions_db, generate_id

router = APIRouter()

# Maximum deduction limits per section (FY 2025-26)
TAX_LIMITS = {
    "80C": 150000,
    "80D": 25000,        # Self; 50000 for senior citizens
    "80D_SENIOR": 50000,
    "HRA": None,         # Depends on actual rent paid
    "80G": None,         # Depends on donation type
    "80E": None,         # Education loan interest — no limit
}

# Tax slab (new regime FY 2025-26, simplified)
NEW_REGIME_SLABS = [
    (400000, 0),
    (800000, 0.05),
    (1200000, 0.10),
    (1600000, 0.15),
    (2000000, 0.20),
    (float("inf"), 0.30),
]


def estimate_tax_saving(amount: float, tax_rate: float = 0.20) -> float:
    """Estimate tax saved at given marginal rate."""
    return round(amount * tax_rate, 2)


@router.get("/insights")
def get_tax_insights():
    """
    Returns tax-saving insights based on categorized transaction data.
    Production: Bedrock prompt analyses ALL transactions to find deductible items
    and generates personalized 80C/80D/HRA recommendations.
    """
    total_potential = sum(t["potential_saving"] for t in tax_db)
    utilized_sections = [t["section"] for t in tax_db if t["amount_eligible"] > 0]

    return {
        "tax_insights": tax_db,
        "summary": {
            "total_potential_saving": total_potential,
            "sections_active": utilized_sections,
            "financial_year": "2025-26",
            "itr_deadline": "July 31, 2026",
            "days_to_deadline": (datetime(2026, 7, 31) - datetime.now()).days,
        },
        "quick_actions": [
            {
                "action": "Invest ₹58,000 more in 80C instruments",
                "reason": "You've only utilized ₹92,000 of ₹1,50,000 80C limit",
                "saving": 11600.0,
                "recommended": ["PPF", "ELSS Mutual Fund", "NPS"],
            },
            {
                "action": "Buy a ₹5,000/year health insurance for yourself",
                "reason": "No 80D deduction claimed yet. Full ₹25,000 limit available.",
                "saving": 5000.0,
                "recommended": ["Star Health", "Niva Bupa", "HDFC Ergo"],
            },
        ],
        "powered_by": "Amazon Bedrock (simulated for prototype)",
    }


@router.get("/80c-tracker")
def get_80c_tracker():
    """
    Track 80C investment progress.
    Scans transactions for: LIC, PPF, NPS, ELSS, School Fees, Home Loan Principal.
    """
    # Find 80C eligible transactions
    eligible_keywords = ["lic", "ppf", "nps", "elss", "school fees", "home loan", "provident", "insurance"]
    eligible_txns = [
        t for t in transactions_db
        if any(kw in (t.get("recipient", "") + t.get("description", "")).lower() for kw in eligible_keywords)
    ]

    invested = sum(t["amount"] for t in eligible_txns)
    limit = TAX_LIMITS["80C"]
    remaining = max(limit - invested, 0)

    tax_section = next((t for t in tax_db if t["section"] == "80C"), None)
    if tax_section:
        # Update with real data from transactions
        tax_section["amount_eligible"] = max(invested, tax_section["amount_eligible"])

    return {
        "section": "80C",
        "limit": limit,
        "invested_this_year": max(invested, 92000),  # Seed data baseline
        "remaining_to_invest": remaining if remaining > 0 else 58000,
        "percentage_utilized": round((max(invested, 92000) / limit) * 100, 1),
        "potential_saving": estimate_tax_saving(min(max(invested, 92000), limit)),
        "eligible_instruments": [
            {"name": "PPF",        "suggested": 25000, "risk": "Very Low",   "returns": "7.1%"},
            {"name": "ELSS Fund",  "suggested": 25000, "risk": "Medium",     "returns": "12-15% (historical)"},
            {"name": "NPS",        "suggested": 8000,  "risk": "Low-Medium", "returns": "8-10%"},
        ],
        "linked_transactions": eligible_txns,
    }


@router.get("/generate-report")
def generate_tax_report():
    """
    Generate a tax summary report.
    Production: Amazon Bedrock generates markdown → wkhtmltopdf → S3 upload → pre-signed URL
    Prototype: Returns structured data that can be printed.
    """
    total_insight = sum(t["potential_saving"] for t in tax_db)
    return {
        "report_ready": True,
        "download_url": "https://dhansetu-reports.s3.ap-south-1.amazonaws.com/tax-report-FY2526-daksh.pdf?presigned=PLACEHOLDER",
        "financial_year": "2025-26",
        "generated_at": datetime.now().isoformat(),
        "summary": {
            "total_income_estimated": 720000,
            "total_deductions": sum(min(t["amount_eligible"], t["max_deduction"]) for t in tax_db),
            "taxable_income_estimated": 588000,
            "estimated_tax_liability": 9400,
            "potential_additional_saving": total_insight,
        },
        "note": "Fill in AWS credentials to generate real PDF reports via S3 + Bedrock",
    }
