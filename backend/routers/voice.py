"""
Voice Accountant Router
────────────────────────
Parses Hindi/Hinglish expense descriptions into structured transaction data.

AWS Integration (production):
  - Amazon Transcribe: Convert audio blob → Indian English/Hindi text
  - Amazon Bedrock (Claude 3.5): Extract amount, category, merchant from text
  - Amazon S3: Store audio recordings (input to Transcribe job)

Prototype: Uses rule-based parsing with Bedrock prompt simulation.
"""
from fastapi import APIRouter
from datetime import datetime
import re
from utils.data_store import voice_history_db, transactions_db, generate_id

router = APIRouter()

# ── Hindi/Hinglish number words ────────────────────────────────────────────────
HINDI_NUMBERS = {
    "ek": 1, "do": 2, "teen": 3, "char": 4, "paanch": 5,
    "chhe": 6, "saat": 7, "aath": 8, "nau": 9, "das": 10,
    "bees": 20, "tees": 30, "chalis": 40, "pachaas": 50,
    "saath": 70, "assi": 80, "nabbe": 90,
    "sau": 100, "hazaar": 1000, "lakh": 100000,
    "pachas": 50, "ek-sau": 100, "pach-sau": 500, "ek-hazaar": 1000,
}

HINDI_CATEGORY_KEYWORDS = {
    "Food":          ["khana", "food", "restaurant", "bhojan", "swiggy", "zomato", "chai", "sabzi",
                      "lunch", "dinner", "breakfast", "dhaba", "hotel", "nashta", "burger", "pizza"],
    "Transport":     ["auto", "rikshaw", "bus", "metro", "cab", "ola", "uber", "rickshaw",
                      "petrol", "diesel", "train", "ticket", "travel", "safar"],
    "Shopping":      ["shopping", "kharid", "mall", "clothes", "kapda", "amazon", "flipkart",
                      "myntra", "online", "market"],
    "Bills":         ["bill", "bijli", "electricity", "water", "paani", "gas", "internet",
                      "recharge", "mobile", "phone", "jio", "airtel", "bsnl"],
    "Health":        ["doctor", "hospital", "dawai", "medicine", "pharmacy", "health",
                      "clinic", "checkup", "test"],
    "Education":     ["book", "kitab", "college", "school", "class", "course", "fees",
                      "tuition", "coaching", "exam"],
    "Entertainment": ["movie", "film", "netflix", "prime", "hotstar", "concert", "show"],
}

PAYMENT_KEYWORDS = {
    "GPay": ["gpay", "google pay", "google"],
    "PhonePe": ["phonepe", "phone pe"],
    "Paytm": ["paytm"],
    "UPI": ["upi"],
    "Cash": ["cash", "naqad", "nakit"],
}


def parse_hindi_amount(text: str) -> float | None:
    """Extract amount from Hindi/English text."""
    text_lower = text.lower().replace(",", "")

    # English digits first (₹500 or 500 rupay)
    patterns = [
        r'₹\s*(\d+(?:\.\d+)?)',
        r'(\d+(?:\.\d+)?)\s*(?:rupay|rupee|rupees|rs|rps)',
        r'(\d+(?:\.\d+)?)',
    ]
    for pat in patterns:
        m = re.search(pat, text_lower)
        if m:
            return float(m.group(1))

    # Hindi number words
    words = text_lower.split()
    total = 0
    i = 0
    while i < len(words):
        word = words[i].rstrip(".")
        if word in HINDI_NUMBERS:
            val = HINDI_NUMBERS[word]
            # Check multiplier next word (e.g., "paanch sau" = 500)
            if i + 1 < len(words) and words[i + 1] in HINDI_NUMBERS:
                next_val = HINDI_NUMBERS[words[i + 1]]
                if next_val >= 100:
                    total += val * next_val
                    i += 2
                    continue
            total += val
        i += 1

    return float(total) if total > 0 else None


def detect_category(text: str) -> str:
    """Detect transaction category from Hinglish text."""
    text_lower = text.lower()
    for category, keywords in HINDI_CATEGORY_KEYWORDS.items():
        if any(kw in text_lower for kw in keywords):
            return category
    return "Other"


def detect_payment_mode(text: str) -> str:
    """Detect payment method from text."""
    text_lower = text.lower()
    for mode, keywords in PAYMENT_KEYWORDS.items():
        if any(kw in text_lower for kw in keywords):
            return mode
    return "Cash"


def extract_merchant(text: str) -> str:
    """Extract merchant name — simplified heuristic."""
    # Look for "at <place>", "se <...>", "ko <...>"
    patterns = [
        r'(?:at|from|se|ko|pe|par)\s+([A-Za-z][A-Za-z\s]{1,20})',
        r'([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)',  # PascalCase brand
    ]
    for pat in patterns:
        m = re.search(pat, text)
        if m:
            candidate = m.group(1).strip()
            if len(candidate) > 2:
                return candidate
    return "Unknown"


@router.post("/parse")
def parse_voice_entry(data: dict):
    """
    Parse a Hindi/Hinglish transcript into a structured expense.

    Production flow:
      1. Audio blob → S3 upload via pre-signed URL
      2. Amazon Transcribe StartTranscriptionJob(audio_s3_key)
      3. Transcribe result → this endpoint as {transcript: "..."}
      4. Amazon Bedrock prompt → structured JSON
      5. Return parsed expense to frontend dialog

    Prototype: Rule-based parser + simulated Bedrock confidence.
    """
    transcript = data.get("transcript", "").strip()
    language = data.get("language", "hinglish")
    add_to_transactions = data.get("add_to_transactions", False)

    if not transcript:
        return {"error": "Empty transcript"}

    # Parse
    amount = parse_hindi_amount(transcript)
    category = detect_category(transcript)
    payment_mode = detect_payment_mode(transcript)
    merchant = extract_merchant(transcript)
    confidence = 0.92 if amount else 0.60

    # Build description (clean up the transcript)
    description = transcript[:80].capitalize()

    parsed = {
        "amount": amount or 0.0,
        "category": category,
        "description": description,
        "payment_mode": payment_mode,
        "merchant": merchant,
        "confidence": confidence,
    }

    # Save to history
    entry = {
        "id": generate_id("voice"),
        "transcript": transcript,
        "parsed": parsed,
        "language": language,
        "confidence": confidence,
        "timestamp": datetime.now().isoformat(),
        "added_to_transactions": add_to_transactions,
        "bedrock_used": False,  # True when AWS Bedrock integration is live
    }
    voice_history_db.insert(0, entry)

    # Optionally add to transactions
    if add_to_transactions and amount:
        txn = {
            "id": generate_id("txn"),
            "amount": amount,
            "recipient": merchant,
            "category": category,
            "source": "Voice",
            "description": description,
            "payment_mode": payment_mode,
            "timestamp": datetime.now().isoformat(),
            "is_suspicious": False,
            "risk_level": "low",
            "risk_score": 0,
        }
        transactions_db.insert(0, txn)
        entry["transaction_id"] = txn["id"]
        entry["added_to_transactions"] = True

    return {
        "success": True,
        "transcript": transcript,
        "parsed": parsed,
        "entry_id": entry["id"],
        "added_to_transactions": entry["added_to_transactions"],
        "message": f"Parsed: ₹{amount or 0:.0f} for {category} via {payment_mode}" if amount else "Could not extract amount. Please try again.",
    }


@router.post("/upload-audio")
def get_audio_upload_url(data: dict):
    """
    Returns a pre-signed S3 URL to upload audio from browser.
    Production: boto3 s3.generate_presigned_url()
    Prototype: Returns a mock URL structure.
    """
    filename = data.get("filename", f"voice_{generate_id()}.webm")
    return {
        "upload_url": f"https://dhansetu-voice-recordings.s3.ap-south-1.amazonaws.com/{filename}?X-Amz-Signature=PLACEHOLDER",
        "s3_key": filename,
        "bucket": "dhansetu-voice-recordings",
        "transcribe_job_name": f"dhansetu-{generate_id()}",
        "note": "Fill in AWS credentials in config.py to enable real S3/Transcribe",
    }


@router.get("/history")
def get_voice_history(limit: int = 20):
    """Get history of voice entries."""
    return {
        "entries": voice_history_db[:limit],
        "total": len(voice_history_db),
    }
