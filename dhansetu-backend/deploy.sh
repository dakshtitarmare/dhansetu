#!/bin/bash
#
# deploy.sh — Package and deploy the DhanSetu Lambda function
#
# PREREQUISITES:
#   1. AWS CLI installed and configured:
#      aws configure   (enter your Access Key, Secret, region: ap-south-1)
#
#   2. Lambda function already created in AWS Console (see infrastructure/setup.md)
#      This script only UPDATES the code — it doesn't create the function.
#
# USAGE:
#   cd dhansetu-backend
#   chmod +x deploy.sh
#   ./deploy.sh
#
# WHAT IT DOES:
#   1. Creates a temporary build directory
#   2. Copies the Lambda handler
#   3. Installs any Python dependencies (boto3 is pre-installed in Lambda runtime)
#   4. Zips everything
#   5. Uploads to Lambda via AWS CLI

set -e  # Exit immediately on any error

# ── Configuration ─────────────────────────────────────────────────────────────
FUNCTION_NAME="DhansetuAnalyzeTransaction"
REGION="ap-south-1"
BUILD_DIR="/tmp/dhansetu_lambda_build"
ZIP_FILE="/tmp/dhansetu_lambda.zip"

echo "🚀 DhanSetu Lambda Deploy"
echo "   Function: $FUNCTION_NAME"
echo "   Region:   $REGION"
echo ""

# ── Clean build directory ──────────────────────────────────────────────────────
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"

# ── Copy Lambda source ─────────────────────────────────────────────────────────
echo "📁 Copying source files..."
cp lambda/analyze_transaction.py "$BUILD_DIR/"

# ── Install Python dependencies if requirements.txt has anything ──────────────
if [ -s lambda/requirements.txt ]; then
    echo "📦 Installing dependencies..."
    pip install \
        --target "$BUILD_DIR" \
        --requirement lambda/requirements.txt \
        --quiet
else
    echo "📦 No extra dependencies (boto3 is built into Lambda runtime)"
fi

# ── Create zip ────────────────────────────────────────────────────────────────
echo "🗜️  Creating deployment package..."
rm -f "$ZIP_FILE"
cd "$BUILD_DIR"
zip -r "$ZIP_FILE" . -q
cd - > /dev/null

ZIP_SIZE=$(du -sh "$ZIP_FILE" | cut -f1)
echo "   Package size: $ZIP_SIZE"

# ── Upload to Lambda ──────────────────────────────────────────────────────────
echo "☁️  Uploading to AWS Lambda..."
aws lambda update-function-code \
    --function-name "$FUNCTION_NAME" \
    --zip-file "fileb://$ZIP_FILE" \
    --region "$REGION" \
    --query 'FunctionArn' \
    --output text

echo ""
echo "✅ Deploy complete!"
echo ""
echo "🧪 Test with:"
echo "   aws lambda invoke \\"
echo "     --function-name $FUNCTION_NAME \\"
echo "     --region $REGION \\"
echo "     --cli-binary-format raw-in-base64-out \\"
echo "     --payload '{\"userId\":\"u1\",\"amount\":500,\"merchant\":\"Swiggy\",\"sourceApp\":\"PhonePe\",\"timestamp\":1700000000000}' \\"
echo "     /tmp/output.json && cat /tmp/output.json"
