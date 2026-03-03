# DhanSetu (धन-सेतु) 🌉
## India's First Family Financial Protection System

> "The Wealth Bridge Between Generations"

---

## 🚀 Quick Start

### Frontend (React / Static HTML)
The prototype is available as a single HTML file:
```
open frontend/index.html
```
**OR** serve it:
```bash
cd frontend
npx serve .
# Visit http://localhost:3000
```

### Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# API Docs: http://localhost:8000/docs
```

---

## 📁 Project Structure

```
dhansetu/
├── frontend/
│   ├── index.html              # Complete React-ready prototype
│   ├── package.json
│   └── src/
│       ├── api/index.js        # All API calls
│       └── components/
│           ├── Dashboard/
│           ├── VoiceAccountant/
│           ├── SubscriptionHunter/
│           ├── ParivarSync/
│           ├── VittRakshak/
│           ├── Udhaar/
│           ├── TaxInsights/
│           └── SplitBill/
│
└── backend/
    ├── main.py                 # FastAPI app entry point
    ├── requirements.txt
    ├── models/
    │   └── schemas.py          # Pydantic data models
    ├── routers/
    │   ├── transactions.py     # GET/POST transactions
    │   ├── fraud.py            # Real-time fraud detection
    │   ├── subscriptions.py    # Subscription management
    │   ├── family.py           # Parivar-Sync
    │   ├── voice.py            # Hindi voice parsing
    │   ├── budget.py           # Budget & AI predictions
    │   ├── udhaar.py           # Udhaar tracker
    │   └── tax.py              # Tax insights
    └── utils/
        └── data_store.py       # In-memory data (replace with DynamoDB)
```

---

## 🎯 Features Implemented

### 1. 🏠 Dashboard
- Real-time spend overview (₹32,450 / ₹35,000)
- Critical fraud alert banner with one-click block
- Category budget bars with overflow warnings
- Recent transactions with source tags
- AI insights panel
- Family safety summary
- Quick action shortcuts

### 2. 💳 Transactions
- All transactions with category filter
- Suspicious transaction highlighting with pulsing animation
- Visual spending chart by category
- Manual transaction entry form
- Source tracking (GPay, PhonePe, Paytm, Manual)

### 3. 📊 Budget & Insights
- Per-category budget tracking
- Amazon Forecast AI predictions for next month
- Overspending alerts before payday
- Smart insights with actionable recommendations
- Month-over-month comparison

### 4. 🛡️ Vitt-Rakshak (Fraud Guard)
- **CRITICAL ALERT**: Papa's ₹50,000 suspicious transfer
- 95% AI confidence score (Amazon Bedrock simulation)
- 12-factor fraud analysis:
  - Large amount detection (25x average)
  - Unknown recipient check
  - Unusual time detection
  - Scam keyword scanner
- One-click Block + Call family
- Real-time transaction checker
- How-it-works explanation
- Known scam patterns reference

### 5. 📧 Leak Hunter (Subscription Optimizer)
- 6 tracked subscriptions with usage analysis
- AI recommendations: cancel unused ones
- Gmail scan simulation (finds 2 hidden subs)
- One-click cancel individual or all unused
- Upcoming renewals with day count
- Annual savings calculator

### 6. 🎙️ Voice Accountant
- Hindi/Hinglish phrase parser
- Clickable example phrases (पचास रुपय ऑटो...)
- Simulated speech recognition
- Parsed result with confidence score
- Auto-adds to transaction history
- Amazon Transcribe + Bedrock integration

### 7. 👨‍👩‍👧 Parivar-Sync (Family Bridge)
- 3 connected family members
- Elderly members marked with special indicator
- Papa alert highlighted prominently
- Hindi voice bill notifications
- Real-time activity feed
- Bill transparency (Beta ne bijli ka bill bhar diya hai)
- AWS AppSync real-time sync

### 8. 🤝 Udhaar Tracker
- Lent vs Borrowed tracking
- WhatsApp auto-reminder button
- One-click settle
- Net receivable calculation
- Settled entries archive

### 9. 📋 Tax Insights
- Section 80C, 80D, HRA, 80G tracking
- ₹39,600 total potential savings
- 80C investment tracker with progress bar
- Auto-categorized transactions
- ITR filing deadline reminder

---

## 🔌 API Endpoints

### Transactions
- `GET /api/transactions/` - List all transactions
- `POST /api/transactions/` - Add new transaction
- `GET /api/transactions/summary` - Category summary

### Fraud Detection
- `GET /api/fraud/alerts` - Active fraud alerts
- `POST /api/fraud/check` - Check transaction in real-time
- `POST /api/fraud/analyze` - Analyze existing transaction
- `GET /api/fraud/stats` - Protection statistics

### Subscriptions
- `GET /api/subscriptions/` - All subscriptions
- `GET /api/subscriptions/analysis` - Savings analysis
- `POST /api/subscriptions/scan-email` - Gmail scan
- `POST /api/subscriptions/{id}/cancel` - Cancel subscription

### Family
- `GET /api/family/members` - Family members
- `GET /api/family/activity-feed` - Activity stream
- `GET /api/family/bill-notifications` - Bill alerts
- `POST /api/family/notify` - Send notification
- `POST /api/family/emergency-block` - Emergency block

### Voice
- `POST /api/voice/parse` - Parse Hindi transcript
- `GET /api/voice/history` - Voice entry history

### Budget
- `GET /api/budget/overview` - Budget data
- `GET /api/budget/predictions` - AI predictions
- `GET /api/budget/insights` - Smart insights

### Udhaar
- `GET /api/udhaar/` - All entries
- `POST /api/udhaar/add` - Add entry
- `POST /api/udhaar/{id}/settle` - Settle
- `POST /api/udhaar/{id}/remind` - Send WhatsApp reminder

### Tax
- `GET /api/tax/insights` - Tax-saving insights
- `GET /api/tax/80c-tracker` - 80C investment tracker

---

## 🏗️ AWS Architecture
- **Amazon Bedrock** (Claude Sonnet): Fraud detection, categorization
- **Amazon Transcribe**: Hindi/Hinglish voice-to-text
- **Amazon Forecast**: Monthly spending predictions
- **AWS Lambda**: Serverless backend (replace FastAPI for prod)
- **Amazon DynamoDB**: Replace in-memory data store
- **Amazon SNS**: Family alert notifications
- **Amazon Polly**: Text-to-speech for elderly
- **AWS AppSync**: Real-time family sync
- **Amazon S3**: Receipt image storage
- **Amazon Cognito**: User authentication
- **AWS Amplify**: Frontend hosting
- **Amazon CloudFront**: CDN
- **API Gateway**: REST/WebSocket

---

## 🎨 Design Philosophy
- Dark theme optimized for night use
- Syne (display) + DM Sans (body) typography
- Color system: Green (safe), Blue (info), Red (danger), Gold (savings)
- Micro-animations for fraud alerts
- Hindi Devanagari script for family notifications
- Mobile-first card layout

---

## 📊 Business Model
- **Freemium**: Free tier (3 family members, basic tracking)
- **Pro (₹99/month)**: Unlimited members, AI optimization, fraud guard
- **Break-even**: 5,000 paying users
- **Year 1 target**: 100K users → ₹99 Lakh/month revenue

---

*Built for AWS AI for Bharat Hackathon by Team RuntimeTerror*
*Team Leader: Daksh Raju Titarmare*
