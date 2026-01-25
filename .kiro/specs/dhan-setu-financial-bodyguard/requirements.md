# Requirements Document

## Introduction

Dhan-Setu is an Android-only React Native application that serves as a "Financial Bodyguard" for Indian families. The system passively tracks expenses, detects hidden subscription leaks, and protects users from financial fraud in real-time through automated monitoring and intelligent alerts.

## Glossary

- **Dhan_Setu_System**: The complete financial bodyguard application including mobile app and AWS serverless backend
- **Notification_Listener**: Android service that monitors payment notifications from UPI apps
- **Fraud_Guard**: Real-time fraud detection component that analyzes transactions for suspicious patterns
- **Leak_Hunter**: Subscription detection system that scans emails for recurring charges
- **Parivar_Sync**: Group expense management system for families and travel groups
- **Settlement_Agent**: AI-powered component that calculates expense splits and generates payment reminders
- **Family_Alert**: Emergency notification system that contacts trusted contacts during fraud detection
- **Trusted_Contact**: User-designated emergency contact for fraud alerts
- **Scam_Pattern**: AI-identified transaction patterns indicating potential fraud
- **Group_Ledger**: Shared expense tracking system for multiple users
- **Voice_Logger**: Hinglish voice command processor for cash expense entry

## Requirements

### Requirement 1: Automatic UPI Transaction Detection

**User Story:** As a user, I want the app to automatically detect my UPI payments from notifications, so that I can track expenses without manual entry.

#### Acceptance Criteria

1. WHEN a UPI payment notification is received from PhonePe or GPay, THE Notification_Listener SHALL capture and parse the notification content
2. WHEN notification content is parsed, THE Dhan_Setu_System SHALL extract transaction amount, merchant name, and timestamp using Amazon Bedrock
3. WHEN transaction data is extracted, THE Dhan_Setu_System SHALL create a structured expense record in DynamoDB
4. WHEN personal information is detected in transaction data, THE Dhan_Setu_System SHALL mask all PII before storage
5. THE Notification_Listener SHALL operate continuously in the background without user intervention

### Requirement 2: Real-Time Fraud Detection

**User Story:** As a user, I want immediate alerts when suspicious transactions occur, so that I can prevent financial fraud.

#### Acceptance Criteria

1. WHEN a transaction amount exceeds the user-defined limit, THE Fraud_Guard SHALL trigger an immediate fraud alert
2. WHEN a transaction matches a known Scam_Pattern, THE Fraud_Guard SHALL classify it as potentially fraudulent
3. IF a transaction is classified as potentially fraudulent, THEN THE Dhan_Setu_System SHALL send a Family_Alert to the designated Trusted_Contact via AWS SNS
4. WHEN fraud is detected, THE Dhan_Setu_System SHALL include transaction details and timestamp in the alert message
5. THE Fraud_Guard SHALL analyze transactions in real-time with response time under 5 seconds

### Requirement 3: Gmail Integration for Subscription Detection

**User Story:** As a user, I want the app to find hidden subscriptions in my emails, so that I can avoid unexpected charges.

#### Acceptance Criteria

1. WHEN the user grants Gmail access, THE Leak_Hunter SHALL connect to Gmail with read-only permissions
2. WHEN scanning emails, THE Leak_Hunter SHALL identify subscription-related emails using Amazon Bedrock
3. WHEN a subscription email is found, THE Dhan_Setu_System SHALL extract renewal date, amount, and service name
4. WHEN a subscription renewal is 3 days away, THE Dhan_Setu_System SHALL send a proactive alert to the user
5. THE Leak_Hunter SHALL scan emails daily and maintain a registry of active subscriptions

### Requirement 4: Group Expense Management

**User Story:** As a user, I want to share expenses with my family or travel group, so that we can track and settle shared costs easily.

#### Acceptance Criteria

1. WHEN a user creates a group, THE Parivar_Sync SHALL generate a unique Group_Ledger accessible to invited members
2. WHEN a group member adds an expense, THE Dhan_Setu_System SHALL sync the transaction to all group members via AWS AppSync
3. WHEN expenses are added to a group, THE Settlement_Agent SHALL automatically calculate each member's share
4. WHEN settlement is due, THE Settlement_Agent SHALL generate payment reminders with exact amounts owed
5. THE Parivar_Sync SHALL maintain real-time synchronization across all group members' devices

### Requirement 5: Voice-Based Cash Entry

**User Story:** As a user, I want to log cash expenses using voice commands in Hinglish, so that I can quickly record transactions without typing.

#### Acceptance Criteria

1. WHEN a user speaks a cash expense in Hinglish, THE Voice_Logger SHALL transcribe the audio using Amazon Transcribe
2. WHEN audio is transcribed, THE Dhan_Setu_System SHALL extract amount, category, and description using Amazon Bedrock
3. WHEN voice data is processed, THE Dhan_Setu_System SHALL create an expense record with the extracted information
4. WHEN transcription fails or is unclear, THE Dhan_Setu_System SHALL prompt the user for clarification
5. THE Voice_Logger SHALL support common Hinglish phrases for expense categories and amounts

### Requirement 6: Data Privacy and Security

**User Story:** As a user, I want my financial data to be secure and private, so that my personal information is protected.

#### Acceptance Criteria

1. WHEN any personal information is processed, THE Dhan_Setu_System SHALL mask or encrypt PII before storage
2. WHEN data is transmitted to AWS services, THE Dhan_Setu_System SHALL use encrypted connections (HTTPS/TLS)
3. WHEN storing transaction data, THE Dhan_Setu_System SHALL implement data retention policies with automatic cleanup
4. WHEN accessing external services, THE Dhan_Setu_System SHALL use minimal required permissions
5. THE Dhan_Setu_System SHALL comply with Indian data protection regulations for financial applications

### Requirement 7: Real-Time Synchronization

**User Story:** As a user, I want my expense data to sync across devices and group members instantly, so that everyone has up-to-date information.

#### Acceptance Criteria

1. WHEN an expense is added, THE Dhan_Setu_System SHALL sync the data to AWS AppSync within 2 seconds
2. WHEN group data changes, THE Dhan_Setu_System SHALL push updates to all group members via GraphQL subscriptions
3. WHEN the device is offline, THE Dhan_Setu_System SHALL queue changes and sync when connectivity is restored
4. WHEN sync conflicts occur, THE Dhan_Setu_System SHALL resolve conflicts using timestamp-based resolution
5. THE Dhan_Setu_System SHALL maintain data consistency across all connected devices and users

### Requirement 8: Intelligent Expense Categorization

**User Story:** As a user, I want my expenses to be automatically categorized, so that I can understand my spending patterns without manual organization.

#### Acceptance Criteria

1. WHEN a transaction is processed, THE Dhan_Setu_System SHALL categorize it using Amazon Bedrock based on merchant name and transaction details
2. WHEN categorization confidence is low, THE Dhan_Setu_System SHALL prompt the user for manual category selection
3. WHEN a user manually corrects a category, THE Dhan_Setu_System SHALL learn from the correction for future similar transactions
4. THE Dhan_Setu_System SHALL support standard expense categories including Food, Transport, Entertainment, Bills, and Shopping
5. WHEN generating spending reports, THE Dhan_Setu_System SHALL group expenses by category with percentage breakdowns

### Requirement 9: Push Notifications and Alerts

**User Story:** As a user, I want to receive timely notifications about my expenses and potential issues, so that I can stay informed about my financial activity.

#### Acceptance Criteria

1. WHEN fraud is detected, THE Dhan_Setu_System SHALL send immediate push notifications via Firebase Cloud Messaging
2. WHEN subscription renewals are approaching, THE Dhan_Setu_System SHALL send reminder notifications 3 days in advance
3. WHEN group expenses are added, THE Dhan_Setu_System SHALL notify relevant group members
4. WHEN settlement reminders are due, THE Dhan_Setu_System SHALL send payment reminder notifications
5. THE Dhan_Setu_System SHALL allow users to customize notification preferences and frequency

### Requirement 10: Offline Capability and Data Persistence

**User Story:** As a user, I want the app to work even when I'm offline, so that I can continue logging expenses without internet connectivity.

#### Acceptance Criteria

1. WHEN the device is offline, THE Dhan_Setu_System SHALL store new expenses locally using React Native AsyncStorage
2. WHEN connectivity is restored, THE Dhan_Setu_System SHALL automatically sync all offline changes to the cloud
3. WHEN viewing historical data offline, THE Dhan_Setu_System SHALL display cached expense records and reports
4. WHEN voice commands are used offline, THE Voice_Logger SHALL queue audio for processing when online
5. THE Dhan_Setu_System SHALL maintain core functionality including expense entry and viewing without internet access