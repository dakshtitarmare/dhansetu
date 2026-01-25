# Dhan-Setu: Financial Bodyguard

Dhan-Setu is an Android-only React Native application designed to act as a "Financial Bodyguard" for Indian families. It leverages a serverless AWS architecture to passively monitor financial transactions, detect fraud in real-time, and automate group expense management.

## 🚀 Overview

The application utilizes Android's `NotificationListenerService` to capture UPI payment notifications (e.g., from PhonePe, GPay) and processes them through **Amazon Bedrock** for intelligent parsing. It maintains real-time data synchronization across family members using **AWS AppSync**, ensuring financial safety and transparency.

**Key Highlights:**
*   **Passive Monitoring:** Automatically tracks transactions without manual entry.
*   **Real-time Fraud Detection:** Instant alerts for suspicious activities using AI.
*   **Family-Centric:** Manages group expenses and settlements seamlessly.
*   **Privacy-First:** Automatic PII masking and strictly local data processing.

---

## 🏗 Architecture

Dhan-Setu is built with a production-ready, RBI-compliant architecture hosted entirely in the **AWS `ap-south-1` (Mumbai)** region.

### High-Level Components
*   **Mobile App:** React Native (Android) with Foreground Service for persistent monitoring.
*   **API Layer:** AWS AppSync (GraphQL) for real-time interactions.
*   **Compute:** AWS Lambda (Node.js & Python) for serverless processing.
*   **AI/ML:** Amazon Bedrock (Claude 3.5 Sonnet) for parsing & fraud analysis; Amazon Transcribe for voice commands.
*   **Database:** Amazon DynamoDB (Single Table Design).
*   **Notifications:** AWS SNS & Firebase Cloud Messaging (FCM).

### Architecture Diagram
![High-Level Architecture](./assets/image.png)

### Data Flow
1.  **Capture:** `NotificationListenerService` intercepts UPI notifications.
2.  **Parse:** Lambda + Bedrock extract transaction details (Amount, Merchant, Category).
3.  **Secure:** PII (Personally Identifiable Information) is masked before storage.
4.  **Analyze:** Fraud detection algorithms analyze patterns in real-time.
5.  **Sync:** Valid transactions are synced to family groups via AppSync.

---

## 🛡 Security & Compliance

*   **RBI Data Locality:** All resources (DynamoDB, Lambda, AppSync) are deployed in Mumbai (`ap-south-1`) to meet regulatory requirements.
*   **PII Masking:** personal details (Phone numbers, Account #, etc.) are masked using AI rules before entering the database.

---

## 🛠 Tech Stack

*   **Frontend:** React Native, TypeScript, Android Native Modules (Kotlin)
*   **Backend:** AWS Serverless (Lambda, AppSync, EventBridge)
*   **AI Models:** Anthropic Claude 3.5 Sonnet (via Amazon Bedrock)
*   **Database:** Amazon DynamoDB
*   **Infrastructure:** AWS SAM / CDK (implied)

---

## 🧩 Key Data Models

*   **Transactions:** Stores expense details, merchant info, and verification status.
*   **Groups:** Manages shared ledgers, members, and settlements.
*   **Subscriptions:** Tracks recurring payments and renewal dates.

---

## 🧪 Testing Strategy

The project employs a dual testing approach:
*   **Unit Tests:** For specific integration points and edge cases.
*   **Property-Based Tests:** Using `fast-check` (TS) and `hypothesis` (Python) to verify core correctness properties (e.g., "All valid UPI notifications must create a transaction record").

---

## 📱 Getting Started

> *Note: This project is designed for Android due to specific notification listening capabilities.*

1.  **Prerequisites:**
    *   Node.js 18+
    *   Java JDK 17+
    *   Android Studio & SDK
    *   AWS Account with appropriate permissions

2.  **Installation:**
    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Running the App:**
    ```bash
    npx react-native run-android
    ```

---
