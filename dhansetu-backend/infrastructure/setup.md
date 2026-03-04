# AWS Infrastructure Setup — DhanSetu Backend

> Complete this guide **once** to create all AWS resources.
> After setup, use `deploy.sh` to push code updates.

---

## Prerequisites

- AWS account with billing enabled
- AWS CLI installed: `aws --version`
- AWS CLI configured: `aws configure` (use region `ap-south-1`)

---

## Step A — Enable Amazon Bedrock Nova Micro

Nova Micro requires a one-time opt-in (free):

1. Open [AWS Console → Amazon Bedrock](https://ap-south-1.console.aws.amazon.com/bedrock/home?region=ap-south-1#/modelaccess)
2. Click **"Manage model access"**
3. Find **"Amazon Nova Micro"** → tick the checkbox
4. Click **"Save changes"** — access is granted instantly

> ⚠️ **Critical**: If you skip this, Lambda will get `AccessDeniedException` from Bedrock.

---

## Step B — Create DynamoDB Table

**Option 1: AWS CLI (recommended)**

```bash
aws dynamodb create-table \
  --table-name DhansetuTransactions \
  --billing-mode PAY_PER_REQUEST \
  --attribute-definitions \
      AttributeName=transactionId,AttributeType=S \
      AttributeName=userId,AttributeType=S \
      AttributeName=timestamp,AttributeType=N \
  --key-schema \
      AttributeName=transactionId,KeyType=HASH \
  --global-secondary-indexes '[
    {
      "IndexName": "userId-timestamp-index",
      "KeySchema": [
        {"AttributeName": "userId", "KeyType": "HASH"},
        {"AttributeName": "timestamp", "KeyType": "RANGE"}
      ],
      "Projection": {"ProjectionType": "ALL"}
    }
  ]' \
  --region ap-south-1
```

**Option 2: Console**
1. Go to DynamoDB → Tables → Create table
2. Table name: `DhansetuTransactions`
3. Partition key: `transactionId` (String)
4. Table settings: On-demand capacity
5. Create → then add GSI: partition=`userId`, sort=`timestamp` (Number)

**Table Schema:**

| Attribute | Type | Role |
|---|---|---|
| `transactionId` | String | Partition key (UUID) |
| `userId` | String | GSI partition key |
| `amount` | Number | INR amount |
| `merchant` | String | Merchant name |
| `category` | String | AI-assigned category |
| `sourceApp` | String | PhonePe / Google Pay / etc. |
| `timestamp` | Number | Epoch ms (GSI sort key) |
| `createdAt` | String | ISO8601 audit timestamp |

---

## Step C — Create IAM Role for Lambda

```bash
# 1. Create the role
aws iam create-role \
  --role-name DhansetuLambdaRole \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {"Service": "lambda.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }]
  }'

# 2. Attach basic Lambda execution policy (CloudWatch logs)
aws iam attach-role-policy \
  --role-name DhansetuLambdaRole \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

# 3. Add inline policy for Bedrock + DynamoDB
aws iam put-role-policy \
  --role-name DhansetuLambdaRole \
  --policy-name DhansetuPolicy \
  --policy-document '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Action": ["bedrock:InvokeModel"],
        "Resource": "arn:aws:bedrock:ap-south-1::foundation-model/amazon.nova-micro-v1:0"
      },
      {
        "Effect": "Allow",
        "Action": ["dynamodb:PutItem", "dynamodb:GetItem", "dynamodb:Query"],
        "Resource": [
          "arn:aws:dynamodb:ap-south-1:*:table/DhansetuTransactions",
          "arn:aws:dynamodb:ap-south-1:*:table/DhansetuTransactions/index/*"
        ]
      }
    ]
  }'

# 4. Note down the Role ARN (you need it in Step D)
aws iam get-role --role-name DhansetuLambdaRole --query 'Role.Arn' --output text
```

---

## Step D — Create Lambda Function

```bash
# Replace <ROLE_ARN> with the ARN from Step C
ROLE_ARN=$(aws iam get-role --role-name DhansetuLambdaRole --query 'Role.Arn' --output text)

# Initial deploy (first time only — afterwards use deploy.sh)
cd /path/to/dhansetu-backend
zip /tmp/dhansetu_lambda.zip lambda/analyze_transaction.py

aws lambda create-function \
  --function-name DhansetuAnalyzeTransaction \
  --runtime python3.11 \
  --role "$ROLE_ARN" \
  --handler analyze_transaction.lambda_handler \
  --zip-file fileb:///tmp/dhansetu_lambda.zip \
  --timeout 15 \
  --memory-size 256 \
  --environment Variables='{DYNAMO_TABLE=DhansetuTransactions}' \
  --region ap-south-1
```

> **Timeout 15s**: Bedrock typically responds in < 500ms. 15s gives headroom for cold starts.
> **Memory 256MB**: Lambda Python runtime needs this. Costs ~$0.000004 per invocation.

---

## Step E — Create API Gateway (HTTP API v2)

```bash
# 1. Create the HTTP API
API_ID=$(aws apigatewayv2 create-api \
  --name "DhansetuAPI" \
  --protocol-type HTTP \
  --cors-configuration \
    AllowOrigins='["*"]',AllowMethods='["POST","OPTIONS"]',AllowHeaders='["Content-Type"]' \
  --region ap-south-1 \
  --query 'ApiId' --output text)

echo "API ID: $API_ID"

# 2. Create Lambda integration
LAMBDA_ARN=$(aws lambda get-function \
  --function-name DhansetuAnalyzeTransaction \
  --region ap-south-1 \
  --query 'Configuration.FunctionArn' --output text)

INTEGRATION_ID=$(aws apigatewayv2 create-integration \
  --api-id "$API_ID" \
  --integration-type AWS_PROXY \
  --integration-uri "$LAMBDA_ARN" \
  --payload-format-version "2.0" \
  --region ap-south-1 \
  --query 'IntegrationId' --output text)

# 3. Create route
aws apigatewayv2 create-route \
  --api-id "$API_ID" \
  --route-key "POST /analyze-transaction" \
  --target "integrations/$INTEGRATION_ID" \
  --region ap-south-1

# 4. Create default stage (auto-deploy)
aws apigatewayv2 create-stage \
  --api-id "$API_ID" \
  --stage-name '$default' \
  --auto-deploy \
  --region ap-south-1

# 5. Grant API Gateway permission to invoke Lambda
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
aws lambda add-permission \
  --function-name DhansetuAnalyzeTransaction \
  --statement-id apigateway-invoke \
  --action lambda:InvokeFunction \
  --principal apigateway.amazonaws.com \
  --source-arn "arn:aws:execute-api:ap-south-1:$ACCOUNT_ID:$API_ID/*/*" \
  --region ap-south-1

# 6. Print the final URL
echo ""
echo "✅ API Gateway URL:"
echo "https://$API_ID.execute-api.ap-south-1.amazonaws.com/analyze-transaction"
echo ""
echo "👆 Copy this URL into src/services/notificationService.ts → API_BASE_URL"
```

---

## Step F — Test End-to-End

```bash
# Replace with your actual API Gateway URL
API_URL="https://YOUR_API_ID.execute-api.ap-south-1.amazonaws.com"

curl -X POST "$API_URL/analyze-transaction" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test_user",
    "amount": 500,
    "merchant": "Swiggy",
    "sourceApp": "PhonePe",
    "timestamp": 1700000000000
  }'
```

**Expected response:**
```json
{
  "transactionId": "550e8400-e29b-41d4-a716-446655440000",
  "userId": "test_user",
  "amount": 500.0,
  "merchant": "Swiggy",
  "category": "Food",
  "sourceApp": "PhonePe",
  "timestamp": 1700000000000
}
```

---

## Step G — Wire URL into the App

Open `src/services/notificationService.ts` and replace:
```typescript
const API_BASE_URL = 'YOUR_API_GATEWAY_URL_HERE';
```
with:
```typescript
const API_BASE_URL = 'https://YOUR_API_ID.execute-api.ap-south-1.amazonaws.com';
```

---

## Estimated Cost (Prototype)

| Service | Cost | For 1,000 transactions |
|---|---|---|
| Lambda | $0.0000002/invocation | $0.0002 |
| Bedrock Nova Micro | $0.000035/1K tokens | ~$0.001 |
| DynamoDB (on-demand) | $1.25/million writes | $0.00125 |
| API Gateway HTTP | $1.00/million requests | $0.001 |
| **Total** | | **~$0.003** |

> 1,000 transactions = **0.3 paise each**. Effectively free for a prototype.
