"""
DhanSetu AWS Configuration
────────────────────────────
Fill in YOUR credentials before the hackathon demo.
DO NOT commit this file to git (add config.py to .gitignore).

Region: ap-south-1 (Mumbai) — lowest latency for India
"""
import os

# ── AWS Core Credentials ──────────────────────────────────────────────────────
AWS_ACCESS_KEY_ID       = os.getenv("AWS_ACCESS_KEY_ID",     "YOUR_AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY   = os.getenv("AWS_SECRET_ACCESS_KEY", "YOUR_AWS_SECRET_ACCESS_KEY")
AWS_SESSION_TOKEN       = os.getenv("AWS_SESSION_TOKEN",     None)   # Only needed for temporary credentials
AWS_REGION              = os.getenv("AWS_REGION",            "ap-south-1")

# ── Amazon Bedrock ────────────────────────────────────────────────────────────
# Model for fraud detection, categorization, insights
BEDROCK_MODEL_ID        = "anthropic.claude-3-5-sonnet-20241022-v2:0"
# Cheaper option (faster, cheaper, good enough for categorization):
BEDROCK_HAIKU_MODEL_ID  = "anthropic.claude-3-haiku-20240307-v1:0"

# ── Amazon DynamoDB ───────────────────────────────────────────────────────────
DYNAMODB_TABLE_NAME     = "DhanSetu"
DYNAMODB_REGION         = AWS_REGION

# ── Amazon Transcribe ─────────────────────────────────────────────────────────
TRANSCRIBE_REGION       = AWS_REGION
TRANSCRIBE_LANGUAGE     = "hi-IN"       # Hindi (India) — also supports en-IN
TRANSCRIBE_OUTPUT_BUCKET = "dhansetu-voice-recordings"

# ── Amazon S3 ─────────────────────────────────────────────────────────────────
S3_BUCKET_VOICE         = "dhansetu-voice-recordings"
S3_BUCKET_REPORTS       = "dhansetu-tax-reports"
S3_BUCKET_RECEIPTS      = "dhansetu-receipts"

# ── Amazon SNS ────────────────────────────────────────────────────────────────
# Main topic for family alerts — subscribes all family member ARNs
SNS_FAMILY_ALERT_TOPIC  = "arn:aws:sns:ap-south-1:YOUR_ACCOUNT_ID:dhansetu-family-alerts"

# ── Amazon Pinpoint ───────────────────────────────────────────────────────────
# Used for SMS to elderly parents + WhatsApp Business API
PINPOINT_APP_ID         = "YOUR_PINPOINT_APP_ID"
PINPOINT_WHATSAPP_CHANNEL = "YOUR_WHATSAPP_ORIGINATING_NUMBER"  # e.g., "+1-555-123-4567"

# ── Amazon Cognito ────────────────────────────────────────────────────────────
COGNITO_USER_POOL_ID    = "ap-south-1_XXXXXXXXX"
COGNITO_CLIENT_ID       = "YOUR_COGNITO_APP_CLIENT_ID"
COGNITO_REGION          = AWS_REGION

# ── AWS AppSync (Real-time Family Sync) ───────────────────────────────────────
APPSYNC_API_URL         = "https://XXXXXXXXXXXXXXXXXX.appsync-api.ap-south-1.amazonaws.com/graphql"
APPSYNC_API_KEY         = "da2-XXXXXXXXXXXXXXXXXXXXXXXXXX"

# ── Amazon Forecast ───────────────────────────────────────────────────────────
FORECAST_DATASET_GROUP  = "dhansetu_spending_dataset_group"
FORECAST_PREDICTOR_ARN  = "arn:aws:forecast:ap-south-1:YOUR_ACCOUNT:predictor/dhansetu_predictor"

# ── Feature Flags ─────────────────────────────────────────────────────────────
# Set to True once you've plugged in credentials and tested each service
USE_REAL_BEDROCK        = False   # Fraud analysis + AI insights via Bedrock
USE_REAL_DYNAMODB       = False   # Persist data in DynamoDB (vs in-memory)
USE_REAL_TRANSCRIBE     = False   # Real Hindi voice recognition
USE_REAL_SNS            = False   # Real family push notifications
USE_REAL_FORECAST       = False   # Amazon Forecast predictions

# ── Helper: boto3 session builder ─────────────────────────────────────────────
def get_boto3_session():
    """Returns a configured boto3 Session. Call this in any router that needs AWS."""
    import boto3
    return boto3.Session(
        aws_access_key_id=AWS_ACCESS_KEY_ID,
        aws_secret_access_key=AWS_SECRET_ACCESS_KEY,
        aws_session_token=AWS_SESSION_TOKEN,
        region_name=AWS_REGION,
    )

def get_bedrock_client():
    """Returns a Bedrock Runtime client."""
    return get_boto3_session().client("bedrock-runtime", region_name=AWS_REGION)

def get_dynamodb_resource():
    """Returns a DynamoDB resource."""
    return get_boto3_session().resource("dynamodb", region_name=DYNAMODB_REGION)

def get_sns_client():
    """Returns an SNS client."""
    return get_boto3_session().client("sns", region_name=AWS_REGION)

def get_transcribe_client():
    """Returns a Transcribe client."""
    return get_boto3_session().client("transcribe", region_name=TRANSCRIBE_REGION)
