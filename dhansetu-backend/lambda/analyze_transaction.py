"""
analyze_transaction.py — AWS Lambda Handler (Steps 5, 6, 7, 8)

WHAT THIS DOES:
  1. Receives a transaction from the mobile app (via API Gateway POST)
  2. Calls Amazon Bedrock (Nova Micro) to categorize the merchant
  3. Stores the full transaction in DynamoDB
  4. Returns the categorized result to the mobile app

INPUT (API Gateway sends this as body JSON):
  {
    "userId":    "user123",
    "amount":    500,
    "merchant":  "Swiggy",
    "sourceApp": "PhonePe",
    "timestamp": 1700000000000   <- epoch milliseconds from Android
  }

OUTPUT:
  {
    "transactionId": "uuid-...",
    "userId":        "user123",
    "amount":        500,
    "merchant":      "Swiggy",
    "category":      "Food",
    "sourceApp":     "PhonePe",
    "timestamp":     1700000000000
  }

ENVIRONMENT VARIABLES (set in Lambda console):
  DYNAMO_TABLE  — name of your DynamoDB table (e.g. "DhansetuTransactions")
  AWS_REGION    — automatically set by Lambda runtime (ap-south-1)

BEDROCK MODEL:
  amazon.nova-micro-v1:0
  ~7x cheaper than Claude Haiku, sub-500ms, perfect for classification

IAM: Lambda execution role needs:
  - bedrock:InvokeModel  (Bedrock)
  - dynamodb:PutItem     (DynamoDB)
"""

import json
import os
import uuid
import logging
from datetime import datetime, timezone

import boto3
from botocore.exceptions import ClientError

# ── Logging ───────────────────────────────────────────────────────────────────
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# ── AWS Clients ───────────────────────────────────────────────────────────────
# boto3 clients are created outside the handler so they're reused across
# Lambda invocations (warm starts) — saves ~50ms per request.

bedrock_runtime = boto3.client(
    service_name='bedrock-runtime',
    region_name=os.environ.get('AWS_REGION', 'ap-south-1')
)

dynamodb = boto3.resource(
    'dynamodb',
    region_name=os.environ.get('AWS_REGION', 'ap-south-1')
)

DYNAMO_TABLE = os.environ.get('DYNAMO_TABLE', 'DhansetuTransactions')
BEDROCK_MODEL = 'amazon.nova-micro-v1:0'

# Valid categories — must match the UI categories in TransactionCategoryModal.tsx
VALID_CATEGORIES = {
    'Food', 'Transport', 'Shopping', 'Bills',
    'Entertainment', 'Health', 'Education',
    'Savings', 'Transfer', 'Other'
}

# ── Merchant → Category cache (in-lambda memory, resets on cold start) ────────
# Avoids repeated Bedrock calls for common merchants in the same Lambda instance.
_category_cache: dict[str, str] = {
    'swiggy':      'Food',
    'zomato':      'Food',
    'uber':        'Transport',
    'ola':         'Transport',
    'amazon':      'Shopping',
    'flipkart':    'Shopping',
    'netflix':     'Entertainment',
    'hotstar':     'Entertainment',
    'irctc':       'Transport',
    'bookmyshow':  'Entertainment',
    'byju':        'Education',
    'phonepe':     'Transfer',
}


# ─────────────────────────────────────────────────────────────────────────────
# Main Lambda handler
# ─────────────────────────────────────────────────────────────────────────────

def lambda_handler(event: dict, context) -> dict:
    logger.info("Event received: %s", json.dumps(event))

    # ── 1. Parse + validate input ────────────────────────────────────────────
    body = parse_body(event)
    if body is None:
        return error_response(400, "Invalid JSON body")

    valid, err = validate_input(body)
    if not valid:
        return error_response(400, err)

    user_id    = str(body['userId'])
    amount     = float(body['amount'])
    merchant   = str(body['merchant']).strip()
    source_app = str(body['sourceApp'])
    timestamp  = int(body['timestamp'])

    # ── 2. Categorize via Bedrock (Nova Micro) ───────────────────────────────
    category = categorize_merchant(merchant)
    logger.info("Merchant '%s' → category '%s'", merchant, category)

    # ── 3. Store transaction in DynamoDB ─────────────────────────────────────
    transaction_id = str(uuid.uuid4())
    created_at     = datetime.now(timezone.utc).isoformat()

    store_transaction(
        transaction_id = transaction_id,
        user_id        = user_id,
        amount         = amount,
        merchant       = merchant,
        category       = category,
        source_app     = source_app,
        timestamp      = timestamp,
        created_at     = created_at,
    )

    # ── 4. Return structured response ────────────────────────────────────────
    return success_response({
        'transactionId': transaction_id,
        'userId':        user_id,
        'amount':        amount,
        'merchant':      merchant,
        'category':      category,
        'sourceApp':     source_app,
        'timestamp':     timestamp,
    })


# ─────────────────────────────────────────────────────────────────────────────
# Step 7 — Bedrock (Amazon Nova Micro) categorization
# ─────────────────────────────────────────────────────────────────────────────

def categorize_merchant(merchant: str) -> str:
    """
    Calls Amazon Bedrock (Nova Micro) to classify the merchant into a category.

    Returns a category string from VALID_CATEGORIES.
    Falls back to 'Other' if Bedrock is unavailable or returns unexpected output.

    BEDROCK MODEL: amazon.nova-micro-v1:0
      - Text-only model, optimized for classification tasks
      - Cost: $0.000035 per 1K input tokens (~7x cheaper than Claude Haiku)
      - Uses the Converse API (works identically across all Amazon models)
    """

    # Check local cache first (common merchants like Swiggy, Uber)
    cache_key = merchant.lower().split()[0]  # first word, lowercase
    if cache_key in _category_cache:
        logger.info("Cache hit for '%s'", cache_key)
        return _category_cache[cache_key]

    # Build the prompt — keep it minimal for Nova Micro (fewer tokens = cheaper)
    prompt = (
        f"Categorize this Indian payment merchant into exactly one of:\n"
        f"Food, Transport, Shopping, Bills, Entertainment, Health, Education, "
        f"Savings, Transfer, Other\n\n"
        f"Merchant: {merchant}\n\n"
        f"Reply with ONLY valid JSON: {{\"category\": \"Food\"}}"
    )

    try:
        # Nova Micro uses the Converse API — same interface as other Amazon models
        response = bedrock_runtime.converse(
            modelId=BEDROCK_MODEL,
            messages=[
                {
                    'role': 'user',
                    'content': [{'text': prompt}]
                }
            ],
            inferenceConfig={
                'maxTokens': 20,      # We only need {"category":"Food"} — ~10 tokens
                'temperature': 0.0,   # Deterministic output for classification
            }
        )

        # Extract the text response
        output_text = response['output']['message']['content'][0]['text'].strip()
        logger.info("Bedrock raw response: %s", output_text)

        # Parse JSON response — handle cases where model adds extra text
        # Try to find the JSON object even if there's surrounding text
        import re
        json_match = re.search(r'\{[^}]+\}', output_text)
        if not json_match:
            logger.warning("No JSON found in Bedrock response: %s", output_text)
            return 'Other'

        parsed = json.loads(json_match.group())
        category = str(parsed.get('category', 'Other')).strip()

        # Validate it's one of our known categories
        if category not in VALID_CATEGORIES:
            logger.warning("Unknown category '%s' from Bedrock — using 'Other'", category)
            category = 'Other'

        # Cache the result for future warm invocations
        _category_cache[cache_key] = category
        return category

    except ClientError as e:
        error_code = e.response['Error']['Code']
        logger.error("Bedrock ClientError: %s — %s", error_code, str(e))
        # Common causes:
        #   AccessDeniedException — model not enabled in Bedrock console
        #   ThrottlingException   — rate limit hit
        return 'Other'

    except (json.JSONDecodeError, KeyError, IndexError) as e:
        logger.error("Bedrock response parse error: %s", str(e))
        return 'Other'

    except Exception as e:
        logger.error("Unexpected Bedrock error: %s", str(e))
        return 'Other'


# ─────────────────────────────────────────────────────────────────────────────
# Step 8 — DynamoDB storage
# ─────────────────────────────────────────────────────────────────────────────

def store_transaction(
    transaction_id: str,
    user_id: str,
    amount: float,
    merchant: str,
    category: str,
    source_app: str,
    timestamp: int,
    created_at: str,
) -> None:
    """
    Writes a transaction record to DynamoDB.

    TABLE SCHEMA:
      Table name:   DhansetuTransactions
      Billing:      On-demand (PAY_PER_REQUEST)
      Partition key: transactionId (String)
      GSI:          userId-timestamp-index
                    Partition: userId (String)
                    Sort:      timestamp (Number)
                    → enables: query all transactions for a user, sorted by time

    DynamoDB uses Decimal for numbers — we convert float amount here.
    """
    from decimal import Decimal

    table = dynamodb.Table(DYNAMO_TABLE)

    item = {
        'transactionId': transaction_id,   # PK
        'userId':        user_id,           # GSI partition key
        'amount':        Decimal(str(amount)),
        'merchant':      merchant,
        'category':      category,
        'sourceApp':     source_app,
        'timestamp':     timestamp,         # GSI sort key (epoch ms)
        'createdAt':     created_at,        # ISO8601 audit trail
    }

    try:
        table.put_item(Item=item)
        logger.info("Stored transaction %s in DynamoDB", transaction_id)
    except ClientError as e:
        # Log but don't fail the request — client already has the category
        # The transaction won't be stored, but at least the UX doesn't break
        logger.error("DynamoDB PutItem failed: %s", e.response['Error']['Message'])


# ─────────────────────────────────────────────────────────────────────────────
# Helper functions
# ─────────────────────────────────────────────────────────────────────────────

def parse_body(event: dict) -> dict | None:
    """Extract and parse JSON body from API Gateway event."""
    body = event.get('body')
    if body is None:
        return None
    if isinstance(body, dict):
        return body           # Lambda test console passes dict directly
    try:
        return json.loads(body)
    except (json.JSONDecodeError, TypeError):
        return None


def validate_input(body: dict) -> tuple[bool, str]:
    """Validate required fields."""
    required = ['userId', 'amount', 'merchant', 'sourceApp', 'timestamp']
    for field in required:
        if field not in body:
            return False, f"Missing required field: {field}"

    try:
        amount = float(body['amount'])
        if amount <= 0:
            return False, "amount must be positive"
    except (TypeError, ValueError):
        return False, "amount must be a number"

    return True, ""


def success_response(data: dict) -> dict:
    return {
        'statusCode': 200,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',   # CORS — restrict in production
        },
        'body': json.dumps(data)
    }


def error_response(status_code: int, message: str) -> dict:
    logger.warning("Error %d: %s", status_code, message)
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
        },
        'body': json.dumps({'error': message})
    }
