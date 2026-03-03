from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum

class TransactionCategory(str, Enum):
    FOOD = "Food"
    TRANSPORT = "Transport"
    ENTERTAINMENT = "Entertainment"
    BILLS = "Bills"
    SHOPPING = "Shopping"
    HEALTH = "Health"
    EDUCATION = "Education"
    OTHER = "Other"

class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class Transaction(BaseModel):
    id: Optional[str] = None
    amount: float
    recipient: str
    category: Optional[TransactionCategory] = None
    description: Optional[str] = None
    timestamp: Optional[datetime] = None
    source: Optional[str] = "Manual"  # GPay, PhonePe, Paytm, Manual
    is_suspicious: Optional[bool] = False
    risk_level: Optional[RiskLevel] = RiskLevel.LOW

class FraudAlert(BaseModel):
    transaction_id: str
    risk_level: RiskLevel
    risk_score: float  # 0-100
    reasons: List[str]
    amount: float
    recipient: str
    timestamp: datetime
    recommendation: str

class Subscription(BaseModel):
    id: Optional[str] = None
    name: str
    amount: float
    renewal_date: str
    last_used: Optional[str] = None
    days_unused: Optional[int] = 0
    category: Optional[str] = "Entertainment"
    logo: Optional[str] = None
    recommendation: Optional[str] = None  # "cancel", "keep", "review"

class FamilyMember(BaseModel):
    id: Optional[str] = None
    name: str
    relation: str  # "Papa", "Mummy", "Son", "Daughter"
    phone: str
    is_verified: bool = False
    is_elderly: bool = False
    last_active: Optional[str] = None

class VoiceEntry(BaseModel):
    transcript: str
    language: str = "hi"  # hi, en, hinglish

class ParsedExpense(BaseModel):
    amount: float
    category: TransactionCategory
    description: str
    payment_mode: str = "Cash"
    confidence: float = 0.95

class BudgetData(BaseModel):
    category: str
    budgeted: float
    spent: float
    percentage: float

class UdhaarEntry(BaseModel):
    id: Optional[str] = None
    person_name: str
    amount: float
    direction: str  # "lent" or "borrowed"
    date: Optional[str] = None
    description: Optional[str] = None
    is_settled: bool = False

class TaxInsight(BaseModel):
    section: str
    description: str
    amount_eligible: float
    max_deduction: float
    potential_saving: float
    category: str

class MonthlyPrediction(BaseModel):
    category: str
    predicted_amount: float
    current_amount: float
    trend: str  # "up", "down", "stable"
    alert: Optional[str] = None
