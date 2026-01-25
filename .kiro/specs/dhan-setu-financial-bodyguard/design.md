# Design Document: Dhan-Setu Financial Bodyguard

## Overview

Dhan-Setu is an Android-only React Native application that functions as a "Financial Bodyguard" for Indian families. The system employs a serverless AWS architecture to passively monitor financial transactions, detect fraud in real-time, and manage group expenses through intelligent automation.

The application leverages Android's NotificationListenerService to capture UPI payment notifications, processes them through Amazon Bedrock for intelligent parsing, and maintains real-time synchronization across family members using AWS AppSync. The architecture prioritizes privacy-first design with automatic PII masking and implements proactive fraud detection with immediate family alerts.

## Architecture

### Production Readiness for India

**RBI Data Locality Compliance:**
All AWS services are deployed in the `ap-south-1` (Mumbai) region to ensure compliance with RBI data localization requirements. This includes:
- DynamoDB tables and indexes
- Lambda functions and their execution environment
- AppSync GraphQL API endpoints
- SNS topics and subscriptions
- All data processing and storage remains within Indian borders

**Android 14+ Compatibility:**
The mobile application implements a foreground service to prevent Android's aggressive background app termination:
- Persistent notification showing "Dhan-Setu is protecting your finances"
- Service maintains NotificationListenerService connection
- Automatic restart capability if service is terminated
- Battery optimization whitelist guidance for users

**Cost Optimization Strategy:**
Amazon Bedrock usage is optimized through dual processing modes:
- **On-Demand Processing**: Real-time fraud detection and UPI notification parsing for immediate alerts
- **Batch Processing**: Non-urgent tasks like historical email scanning and subscription detection (50% cost savings)
- Intelligent routing based on urgency and user-defined priority settings

### High-Level Architecture

```mermaid
graph TB
    subgraph "Android Device"
        RN[React Native App]
        NLS[NotificationListenerService]
        AS[AsyncStorage]
    end
    
    subgraph "AWS Cloud (ap-south-1 Mumbai)"
        subgraph "API Layer"
            APPSYNC[AWS AppSync<br/>GraphQL API]
        end
        
        subgraph "Compute Layer"
            L1[Fraud Detection<br/>Lambda]
            L2[Notification Parser<br/>Lambda]
            L3[Email Scanner<br/>Lambda]
            L4[Voice Processor<br/>Lambda]
            L5[Settlement<br/>Lambda]
        end
        
        subgraph "AI/ML Services"
            BEDROCK[Amazon Bedrock<br/>Claude 3.5 Sonnet<br/>On-Demand + Batch Processing]
            TRANSCRIBE[Amazon Transcribe]
        end
        
        subgraph "Data Layer"
            DDB[DynamoDB<br/>Single Table]
        end
        
        subgraph "External Services"
            SNS[AWS SNS<br/>Family Alerts]
            FCM[Firebase Cloud<br/>Messaging]
            GMAIL[Gmail API<br/>Read-only]
        end
    end
    
    NLS --> L2
    RN --> APPSYNC
    APPSYNC --> L1
    APPSYNC --> L3
    APPSYNC --> L4
    APPSYNC --> L5
    L1 --> BEDROCK
    L2 --> BEDROCK
    L3 --> BEDROCK
    L4 --> TRANSCRIBE
    L4 --> BEDROCK
    L1 --> SNS
    L1 --> FCM
    L3 --> GMAIL
    L1 --> DDB
    L2 --> DDB
    L3 --> DDB
    L4 --> DDB
    L5 --> DDB
    APPSYNC --> DDB
```

### Data Flow Architecture

```mermaid
sequenceDiagram
    participant NLS as NotificationListener
    participant Lambda as Parser Lambda
    participant Bedrock as Amazon Bedrock
    participant FraudLambda as Fraud Lambda
    participant SNS as AWS SNS
    participant DDB as DynamoDB
    participant AppSync as AWS AppSync
    participant RN as React Native App
    
    NLS->>Lambda: UPI Notification
    Lambda->>Bedrock: Parse notification text
    Bedrock-->>Lambda: Structured transaction data
    Lambda->>DDB: Store masked transaction
    Lambda->>FraudLambda: Trigger fraud check
    FraudLambda->>Bedrock: Analyze for fraud patterns
    alt Fraud Detected
        FraudLambda->>SNS: Send family alert
        FraudLambda->>RN: Push notification via FCM
    end
    Lambda->>AppSync: Publish transaction update
    AppSync->>RN: Real-time sync via subscription
```

### Architecture Diagram

The following diagram illustrates the end-to-end architecture of **Dhan-Setu Financial Bodyguard**, showing the interaction between the Android device, AWS serverless backend (ap-south-1), AI services powered by Amazon Bedrock, and external integrations.

![Dhan-Setu High-Level Architecture](./assets/image.png)

**Figure 1:** Dhan-Setu end-to-end architecture deployed entirely in the ap-south-1 (Mumbai) region to comply with RBI data localization requirements.

**Android Foreground Service Implementation:**
```kotlin
class DhanSetuForegroundService : Service() {
    private val NOTIFICATION_ID = 1001
    private val CHANNEL_ID = "dhan_setu_protection"
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        createNotificationChannel()
        
        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Dhan-Setu Financial Protection")
            .setContentText("Monitoring your financial transactions")
            .setSmallIcon(R.drawable.ic_shield)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()
            
        startForeground(NOTIFICATION_ID, notification)
        
        // Ensure NotificationListenerService stays active
        ensureNotificationListenerActive()
        
        return START_STICKY // Restart if killed by system
    }
    
    private fun ensureNotificationListenerActive() {
        // Check and restart NotificationListenerService if needed
        val intent = Intent(this, DhanSetuNotificationListener::class.java)
        startService(intent)
    }
}
```

### 2. AWS AppSync GraphQL API

**Schema Design:**
```graphql
type Transaction @model @auth(rules: [{allow: owner}]) {
  id: ID!
  userId: ID! @index(name: "byUser")
  amount: Float!
  merchant: String!
  timestamp: AWSDateTime!
  category: String!
  paymentMethod: PaymentMethod!
  groupId: ID @index(name: "byGroup")
  isVerified: Boolean!
  metadata: AWSJSON
}

type Group @model @auth(rules: [{allow: owner}]) {
  id: ID!
  name: String!
  members: [GroupMember!]!
  expenses: [Transaction!] @hasMany(indexName: "byGroup", fields: ["id"])
  settlements: [Settlement!] @hasMany
}

type Subscription @model @auth(rules: [{allow: owner}]) {
  id: ID!
  serviceName: String!
  amount: Float!
  renewalDate: AWSDate!
  isActive: Boolean!
  emailSource: String
}
```

**Real-time Subscriptions:**
```graphql
subscription OnTransactionAdded($userId: ID!) {
  onCreateTransaction(filter: {userId: {eq: $userId}}) {
    id
    amount
    merchant
    timestamp
    category
  }
}

subscription OnFraudAlert($userId: ID!) {
  onCreateFraudAlert(filter: {userId: {eq: $userId}}) {
    transactionId
    riskLevel
    reason
    timestamp
  }
}
```

### 3. AWS Lambda Functions

#### Notification Parser Lambda
**Purpose:** Parse UPI notifications and extract transaction data
**Trigger:** Direct invocation from Android NotificationListenerService
**Runtime:** Node.js 18.x
**Region:** ap-south-1 (Mumbai)

```javascript
exports.handler = async (event) => {
  const { notificationText, packageName, userId, priority = 'HIGH' } = event;
  
  // Determine processing mode based on priority
  const processingMode = priority === 'HIGH' ? 'ON_DEMAND' : 'BATCH';
  
  // Call Bedrock with appropriate processing mode
  const bedrockParams = {
    modelId: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
    body: JSON.stringify({
      anthropic_version: "bedrock-2023-05-31",
      messages: [{
        role: "user",
        content: `Parse this UPI notification: ${notificationText}`
      }]
    })
  };
  
  let parsedData;
  if (processingMode === 'BATCH') {
    // Queue for batch processing (50% cost savings)
    parsedData = await queueForBatchProcessing(bedrockParams, userId);
  } else {
    // Process immediately for real-time fraud detection
    parsedData = await bedrockClient.invokeModel(bedrockParams);
  }
  
  // Mask PII and store in DynamoDB (ap-south-1)
  const maskedTransaction = await maskPII(parsedData);
  await storeToDynamoDB(maskedTransaction, userId);
  
  // Always trigger fraud detection immediately for HIGH priority
  if (priority === 'HIGH') {
    await triggerFraudCheck(maskedTransaction);
  }
  
  return { success: true, transactionId: maskedTransaction.id };
};
```

#### Fraud Detection Lambda
**Purpose:** Analyze transactions for fraud patterns and trigger alerts
**Trigger:** EventBridge from Notification Parser Lambda
**Runtime:** Python 3.11
**Region:** ap-south-1 (Mumbai)

```python
import boto3
import json

def lambda_handler(event, context):
    transaction = event['transaction']
    user_settings = get_user_settings(transaction['userId'])
    
    # Check amount threshold
    if transaction['amount'] > user_settings['fraud_threshold']:
        risk_level = 'HIGH'
        reason = f"Amount {transaction['amount']} exceeds threshold {user_settings['fraud_threshold']}"
    
    # Always use ON_DEMAND for fraud detection (real-time alerts)
    bedrock_response = bedrock_client.invoke_model(
        modelId='anthropic.claude-3-5-sonnet-20241022-v2:0',
        body=json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "messages": [{
                "role": "user", 
                "content": f"Analyze this transaction for fraud patterns: {transaction}"
            }]
        })
    )
    
    if risk_level == 'HIGH':
        # Send family alert via SNS (ap-south-1)
        sns_client.publish(
            TopicArn=user_settings['family_alert_topic'],
            Message=f"Fraud alert: {reason}",
            Subject="Dhan-Setu Fraud Alert"
        )
        
        # Send push notification
        send_push_notification(transaction['userId'], {
            'type': 'FRAUD_ALERT',
            'transaction': transaction,
            'reason': reason
        })
    
    return {'statusCode': 200}
```

### 4. DynamoDB Single Table Design

**Table Name:** `DhanSetuData`
**Region:** ap-south-1 (Mumbai) - RBI Compliance
**Partition Key:** `PK` (String)
**Sort Key:** `SK` (String)

**Access Patterns:**
```
# User Transactions
PK: USER#<userId>
SK: TRANSACTION#<timestamp>#<transactionId>

# Group Expenses  
PK: GROUP#<groupId>
SK: EXPENSE#<timestamp>#<transactionId>

# User Subscriptions
PK: USER#<userId>
SK: SUBSCRIPTION#<serviceName>

# Group Members
PK: GROUP#<groupId>
SK: MEMBER#<userId>

# Fraud Alerts
PK: USER#<userId>
SK: FRAUD#<timestamp>#<alertId>

# User Settings
PK: USER#<userId>
SK: SETTINGS
```

**GSI Design:**
- **GSI1:** `GSI1PK` (Group lookups), `GSI1SK` (Member queries)
- **GSI2:** `GSI2PK` (Category queries), `GSI2SK` (Date range queries)

## Data Models

### Core Data Structures

```typescript
// DynamoDB Item Structure
interface DynamoDBItem {
  PK: string;           // Partition Key
  SK: string;           // Sort Key
  GSI1PK?: string;      // Global Secondary Index 1 PK
  GSI1SK?: string;      // Global Secondary Index 1 SK
  GSI2PK?: string;      // Global Secondary Index 2 PK
  GSI2SK?: string;      // Global Secondary Index 2 SK
  EntityType: string;   // TRANSACTION | GROUP | USER | SUBSCRIPTION
  CreatedAt: string;    // ISO timestamp
  UpdatedAt: string;    // ISO timestamp
  TTL?: number;         // Time to live for temporary data
  Data: any;            // Entity-specific data
}

// Transaction Entity
interface TransactionData {
  id: string;
  userId: string;
  amount: number;
  merchantName: string;
  merchantMasked: string;  // PII-masked version
  category: string;
  paymentMethod: 'UPI' | 'CASH' | 'CARD';
  timestamp: string;
  source: 'NOTIFICATION' | 'VOICE' | 'MANUAL';
  groupId?: string;
  isVerified: boolean;
  metadata: {
    originalNotification?: string;
    confidence: number;
    processingTime: number;
  };
}

// Group Entity
interface GroupData {
  id: string;
  name: string;
  createdBy: string;
  members: GroupMember[];
  settings: {
    autoSplit: boolean;
    defaultSplitType: 'EQUAL' | 'CUSTOM';
    currency: 'INR';
  };
  stats: {
    totalExpenses: number;
    memberCount: number;
    lastActivity: string;
  };
}

// Subscription Entity
interface SubscriptionData {
  id: string;
  userId: string;
  serviceName: string;
  amount: number;
  currency: 'INR';
  renewalDate: string;
  frequency: 'MONTHLY' | 'YEARLY' | 'QUARTERLY';
  isActive: boolean;
  emailSource: string;
  lastNotified?: string;
  confidence: number;
}
```

### Privacy and PII Handling

**PII Masking Strategy:**
```typescript
interface PIIMaskingRules {
  merchantName: (name: string) => string;    // "Starbucks Coffee" → "S****** C*****"
  phoneNumbers: (text: string) => string;   // "+91XXXXXXXXXX" → "+91****XXXX"
  accountNumbers: (text: string) => string; // "1234567890" → "****7890"
  addresses: (text: string) => string;      // Full address → City only
  emails: (text: string) => string;         // "user@domain.com" → "u***@d*****.com"
}

// Implementation using Amazon Bedrock
const maskPII = async (transactionText: string): Promise<string> => {
  const prompt = `
    Mask all personally identifiable information in this transaction:
    ${transactionText}
    
    Rules:
    - Keep merchant names partially visible (first and last character)
    - Mask phone numbers except last 4 digits
    - Mask account numbers except last 4 digits
    - Remove full addresses, keep only city
    - Preserve transaction amount and timestamp
  `;
  
  const response = await bedrockClient.invokeModel({
    modelId: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
    body: JSON.stringify({
      anthropic_version: "bedrock-2023-05-31",
      messages: [{ role: "user", content: prompt }]
    })
  });
  
  return JSON.parse(response.body).content[0].text;
};
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Let me analyze the acceptance criteria to determine which ones are testable as properties.

### Property Reflection

After analyzing all acceptance criteria, I identified several areas where properties can be consolidated to eliminate redundancy:

- Fraud detection properties (2.1, 2.2, 2.3, 2.4, 9.1) can be combined into comprehensive fraud detection workflows
- Data extraction properties (1.2, 3.3, 5.2) follow similar patterns of structured data extraction
- Notification properties (9.1, 9.2, 9.3, 9.4) all involve triggering notifications under different conditions
- Offline sync properties (7.3, 10.1, 10.2, 10.4) all relate to offline behavior and sync recovery
- PII masking properties (1.4, 6.1) both address personal information protection

### Correctness Properties

Based on the prework analysis, here are the consolidated correctness properties:

**Property 1: UPI Notification Processing**
*For any* valid UPI payment notification from PhonePe or GPay, the system should successfully capture, parse, and extract transaction amount, merchant name, and timestamp, then create a structured expense record in DynamoDB
**Validates: Requirements 1.1, 1.2, 1.3**

**Property 2: PII Masking Consistency**
*For any* transaction data containing personal information (phone numbers, account numbers, addresses), the system should mask all PII before storage while preserving transaction functionality
**Validates: Requirements 1.4, 6.1**

**Property 3: Fraud Detection and Alerting**
*For any* transaction that exceeds user-defined limits or matches known scam patterns, the system should classify it as fraudulent, send a family alert via SNS, and include complete transaction details in the alert
**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

**Property 4: Email Subscription Detection**
*For any* email containing subscription information, the system should correctly identify it as subscription-related and extract renewal date, amount, and service name
**Validates: Requirements 3.2, 3.3**

**Property 5: Subscription Renewal Alerts**
*For any* subscription with a renewal date exactly 3 days in the future, the system should send a proactive alert to the user
**Validates: Requirements 3.4, 9.2**

**Property 6: Group Creation and Access**
*For any* new group created by a user, the system should generate a unique Group_Ledger with correct member access permissions
**Validates: Requirements 4.1**

**Property 7: Group Expense Synchronization**
*For any* expense added to a group by one member, the system should sync the transaction to all other group members and notify them of the addition
**Validates: Requirements 4.2, 7.2, 9.3**

**Property 8: Settlement Calculation Accuracy**
*For any* group with expenses, the Settlement_Agent should calculate member shares that are mathematically correct and sum to the total expense amount
**Validates: Requirements 4.3, 4.4**

**Property 9: Voice Command Processing**
*For any* Hinglish voice command containing expense information, the system should transcribe the audio, extract amount/category/description, and create a valid expense record
**Validates: Requirements 5.1, 5.2, 5.3**

**Property 10: Voice Transcription Error Handling**
*For any* voice transcription with low confidence or unclear content, the system should prompt the user for clarification rather than creating incorrect expense records
**Validates: Requirements 5.4**

**Property 11: Sync Conflict Resolution**
*For any* conflicting changes made to the same data by different users, the system should resolve conflicts using timestamp-based resolution consistently
**Validates: Requirements 7.4**

**Property 12: Automatic Expense Categorization**
*For any* transaction processed by the system, it should be assigned an appropriate category based on merchant name and transaction details, with low-confidence categorizations prompting user input
**Validates: Requirements 8.1, 8.2**

**Property 13: Spending Report Accuracy**
*For any* set of categorized expenses, the generated spending report should correctly group expenses by category with percentage breakdowns that sum to 100%
**Validates: Requirements 8.5**

**Property 14: Offline Data Persistence and Sync**
*For any* expense created while offline, the system should store it locally and automatically sync to the cloud when connectivity is restored, including voice commands queued for processing
**Validates: Requirements 10.1, 10.2, 10.4**

**Property 15: Offline Data Access**
*For any* cached expense data, the system should display historical records and reports when offline without requiring internet connectivity
**Validates: Requirements 10.3**

## Error Handling

### Error Categories and Strategies

**1. Network and Connectivity Errors**
- **Offline Mode**: Queue all operations locally using AsyncStorage
- **Sync Failures**: Implement exponential backoff retry mechanism
- **API Timeouts**: Graceful degradation with cached data display
- **AppSync Connection Loss**: Automatic reconnection with subscription restoration

**2. AI/ML Service Errors**
- **Bedrock API Failures**: Fallback to rule-based parsing for critical operations
- **Low Confidence Parsing**: Prompt user for manual verification
- **Transcribe Failures**: Allow manual text entry as alternative
- **Rate Limiting**: Implement request queuing with priority levels

**3. Data Integrity Errors**
- **Malformed Notifications**: Log and skip with user notification
- **Duplicate Transactions**: Implement deduplication based on timestamp and amount
- **Invalid Group Operations**: Validate permissions before execution
- **Sync Conflicts**: Timestamp-based resolution with user notification

**4. Security and Privacy Errors**
- **PII Masking Failures**: Reject storage and alert administrators
- **Authentication Failures**: Force re-authentication with secure token refresh
- **Permission Violations**: Log security events and deny access
- **Data Breach Detection**: Immediate alert and system lockdown

**Error Handling Implementation:**
```typescript
interface ErrorHandler {
  handleNetworkError(error: NetworkError): Promise<void>;
  handleAIServiceError(error: AIServiceError): Promise<void>;
  handleDataError(error: DataError): Promise<void>;
  handleSecurityError(error: SecurityError): Promise<void>;
}

class DhanSetuErrorHandler implements ErrorHandler {
  async handleNetworkError(error: NetworkError): Promise<void> {
    switch (error.type) {
      case 'OFFLINE':
        await this.enableOfflineMode();
        break;
      case 'TIMEOUT':
        await this.retryWithBackoff(error.operation);
        break;
      case 'SYNC_FAILURE':
        await this.queueForRetry(error.data);
        break;
    }
  }
  
  async handleAIServiceError(error: AIServiceError): Promise<void> {
    if (error.confidence < 0.7) {
      await this.promptUserVerification(error.data);
    } else {
      await this.fallbackToRuleBasedParsing(error.input);
    }
  }
}
```

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit testing and property-based testing to ensure comprehensive coverage:

**Unit Tests:**
- Focus on specific examples and edge cases
- Test integration points between components
- Verify error conditions and boundary cases
- Test specific user scenarios and workflows

**Property-Based Tests:**
- Verify universal properties across all inputs
- Use randomized input generation for comprehensive coverage
- Test system behavior under various conditions
- Validate mathematical correctness of calculations

### Property-Based Testing Configuration

**Framework Selection:**
- **React Native/TypeScript**: Use `fast-check` library for property-based testing
- **AWS Lambda/Python**: Use `hypothesis` library for property-based testing
- **AWS Lambda/Node.js**: Use `fast-check` library for property-based testing

**Test Configuration:**
- Minimum 100 iterations per property test
- Each property test references its design document property
- Tag format: **Feature: dhan-setu-financial-bodyguard, Property {number}: {property_text}**

**Example Property Test Structure:**
```typescript
import fc from 'fast-check';

describe('Property 1: UPI Notification Processing', () => {
  it('should process any valid UPI notification correctly', () => {
    // Feature: dhan-setu-financial-bodyguard, Property 1: UPI Notification Processing
    fc.assert(fc.property(
      fc.record({
        amount: fc.float({ min: 1, max: 100000 }),
        merchant: fc.string({ minLength: 3, maxLength: 50 }),
        timestamp: fc.date(),
        app: fc.constantFrom('PhonePe', 'GPay')
      }),
      async (notification) => {
        const result = await processUPINotification(notification);
        
        expect(result.success).toBe(true);
        expect(result.transaction.amount).toBe(notification.amount);
        expect(result.transaction.merchant).toContain(notification.merchant);
        expect(result.transaction.timestamp).toBeDefined();
        
        // Verify DynamoDB record creation
        const dbRecord = await getDynamoDBRecord(result.transaction.id);
        expect(dbRecord).toBeDefined();
        expect(dbRecord.Data.amount).toBe(notification.amount);
      }
    ), { numRuns: 100 });
  });
});
```

**Unit Test Balance:**
- Unit tests complement property tests by focusing on specific scenarios
- Avoid excessive unit tests - property tests handle broad input coverage
- Unit tests should focus on:
  - Specific integration examples (Gmail API connection)
  - Edge cases (empty notifications, malformed data)
  - Error conditions (network failures, API errors)
  - User workflow examples (group creation, voice commands)

**Test Data Generation:**
- Generate realistic Indian financial data (INR amounts, Indian merchant names)
- Create valid UPI notification formats for PhonePe and GPay
- Generate Hinglish voice command samples
- Create realistic email subscription formats
- Generate group expense scenarios with multiple participants

### Integration Testing

**AWS Service Integration:**
- Test AppSync GraphQL operations with real AWS endpoints
- Verify DynamoDB single-table design with complex queries
- Test Bedrock model invocations with rate limiting
- Validate SNS message delivery to test topics

**React Native Integration:**
- Test NotificationListenerService with mock notifications
- Verify AsyncStorage operations for offline functionality
- Test voice recording and playback functionality
- Validate push notification handling

**End-to-End Scenarios:**
- Complete fraud detection workflow from notification to family alert
- Full group expense flow from creation to settlement
- Voice command processing from audio to expense record
- Offline-to-online sync recovery scenarios