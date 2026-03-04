// ─────────────────────────────────────────────────────────────────────────────
// MOCK API — Static data layer for frontend prototype
//
// HOW TO USE:
//   Import from here while building UI. Each function has a comment block
//   showing exactly which real API endpoint replaces it and the expected
//   request/response shape.
//
//   When backend is ready:
//     1. Import { api } from './api'
//     2. Replace mock function call with the real api.xxx() call shown below
//     3. Remove the mock function
// ─────────────────────────────────────────────────────────────────────────────

import type {
    Transaction,
    TransactionSummary,
    ParsedNotification,
    ParsedTransaction,
    FraudAlert,
    FraudStats,
    BudgetOverview,
    FamilyMember,
} from './api';

// ── Simulated network delay ─────────────────────────────────────────────────
const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

// ── Transactions ─────────────────────────────────────────────────────────────

/**
 * BACKEND WIRE:
 *   api.getTransactions(limit, category)
 *   GET /api/transactions/?limit=30&category=Food
 *   Response: Transaction[]
 */
export async function mockGetTransactions(limit = 30, category?: string): Promise<Transaction[]> {
    await delay();
    const all: Transaction[] = [
        {
            id: 'txn_001',
            amount: 50000,
            recipient: '+91-9999888877',
            category: 'Unknown',
            source: 'GPay',
            description: 'Unknown Transfer',
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            is_suspicious: true,
            risk_level: 'critical',
            risk_score: 95,
        },
        {
            id: 'txn_002',
            amount: 450,
            recipient: 'Swiggy',
            category: 'Food',
            source: 'PhonePe',
            description: 'Biryani order',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            is_suspicious: false,
            risk_level: 'low',
            risk_score: 5,
        },
        {
            id: 'txn_003',
            amount: 2400,
            recipient: 'MSEB Electricity',
            category: 'Bills',
            source: 'Paytm',
            description: 'Monthly electricity',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            is_suspicious: false,
            risk_level: 'low',
            risk_score: 2,
        },
        {
            id: 'txn_004',
            amount: 80,
            recipient: 'Auto Rikshaw',
            category: 'Transport',
            source: 'GPay',
            description: 'Daily commute',
            timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
            is_suspicious: false,
            risk_level: 'low',
            risk_score: 0,
        },
        {
            id: 'txn_005',
            amount: 799,
            recipient: 'Netflix',
            category: 'Entertainment',
            source: 'GPay',
            description: 'Monthly subscription',
            timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
            is_suspicious: false,
            risk_level: 'low',
            risk_score: 3,
        },
        {
            id: 'txn_006',
            amount: 350,
            recipient: 'Apollo Pharmacy',
            category: 'Health',
            source: 'PhonePe',
            description: 'Medicines',
            timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            is_suspicious: false,
            risk_level: 'low',
            risk_score: 0,
        },
    ];
    const filtered = category ? all.filter((t) => t.category === category) : all;
    return filtered.slice(0, limit);
}

/**
 * BACKEND WIRE:
 *   api.getTransactionSummary()
 *   GET /api/transactions/summary
 *   Response: TransactionSummary
 */
export async function mockGetTransactionSummary(): Promise<TransactionSummary> {
    await delay(300);
    return {
        total_spent: 54079,
        transaction_count: 24,
        suspicious_count: 1,
        by_category: {
            Food: 3200,
            Transport: 1800,
            Bills: 4500,
            Entertainment: 1598,
            Health: 980,
            Shopping: 2100,
        },
        top_merchant: 'Swiggy',
    };
}

/**
 * BACKEND WIRE:
 *   api.parseNotification(notificationText, sourceApp)
 *   POST /api/transactions/from-notification
 *   Request:  { notification_text: string, source_app: string }
 *   Response: ParsedNotification { success, parsed, dialog_data }
 *
 * This is called by notificationService.ts when a payment notification fires.
 * The backend uses NLP to extract amount, recipient, UPI ID, and risk level.
 */
export async function mockParseNotification(
    notificationText: string,
    sourceApp: string,
): Promise<ParsedNotification> {
    await delay(200);

    // Simple client-side regex fallback for prototype
    const amountMatch = notificationText.match(/[₹Rs.]\s?(\d[\d,]*)/i);
    const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 0;

    const recipientMatch = notificationText.match(/(?:to|paid to|sent to)\s+([A-Za-z0-9\s]+)/i);
    const recipient = recipientMatch ? recipientMatch[1].trim() : 'Unknown';

    const parsed: ParsedTransaction = {
        id: `txn_${Date.now()}`,
        amount,
        recipient,
        category: 'Uncategorized',
        source: sourceApp,
        timestamp: new Date().toISOString(),
        is_suspicious: amount > 10000,
        risk_level: amount > 10000 ? 'high' : 'low',
        risk_score: amount > 10000 ? 70 : 5,
    };

    return {
        success: true,
        parsed,
        dialog_data: {
            amount,
            recipient,
            suggested_category: 'Uncategorized',
            is_suspicious: parsed.is_suspicious,
            risk_level: parsed.risk_level,
        },
    };
}

/**
 * BACKEND WIRE:
 *   api.confirmNotification(parsed, category, note)
 *   POST /api/transactions/from-notification/confirm
 *   Request:  { parsed: ParsedTransaction, category: string, note?: string }
 *   Response: { success: boolean, transaction: Transaction }
 */
export async function mockConfirmNotification(
    parsed: ParsedTransaction,
    category: string,
    note?: string,
): Promise<{ success: boolean; transaction: Transaction }> {
    await delay(300);
    const transaction: Transaction = {
        ...parsed,
        category,
        description: note ?? `Payment to ${parsed.recipient}`,
        risk_level: parsed.risk_level as Transaction['risk_level'],
    };
    return { success: true, transaction };
}

// ── Fraud ────────────────────────────────────────────────────────────────────

/**
 * BACKEND WIRE:
 *   api.getFraudAlerts()
 *   GET /api/fraud/alerts
 *   Response: FraudAlert[]
 */
export async function mockGetFraudAlerts(): Promise<FraudAlert[]> {
    await delay(350);
    return [
        {
            id: 'alert_001',
            transaction_id: 'txn_001',
            risk_level: 'critical',
            risk_score: 95,
            reasons: ['Midnight transfer', 'Unknown recipient', 'Amount exceeds average 10x'],
            amount: 50000,
            recipient: '+91-9999888877',
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            recommendation: 'Block immediately and verify with family',
            family_notified: true,
            status: 'active',
        },
    ];
}

/**
 * BACKEND WIRE:
 *   api.getFraudStats()
 *   GET /api/fraud/stats
 *   Response: FraudStats
 */
export async function mockGetFraudStats(): Promise<FraudStats> {
    await delay();
    return { total_alerts: 3, blocked_amount: 75000, active_alerts: 1 };
}

// ── Budget ───────────────────────────────────────────────────────────────────

/**
 * BACKEND WIRE:
 *   api.getBudgetOverview()
 *   GET /api/budget/overview
 *   Response: BudgetOverview
 */
export async function mockGetBudgetOverview(): Promise<BudgetOverview> {
    await delay();
    return {
        monthly_budget: 30000,
        spent_this_month: 14079,
        remaining: 15921,
        percentage_used: 46.9,
        categories: [
            { name: 'Food', budget: 5000, spent: 3200, percentage: 64 },
            { name: 'Transport', budget: 3000, spent: 1800, percentage: 60 },
            { name: 'Bills', budget: 5000, spent: 4500, percentage: 90 },
            { name: 'Entertainment', budget: 2000, spent: 1598, percentage: 79.9 },
            { name: 'Health', budget: 3000, spent: 980, percentage: 32.7 },
            { name: 'Shopping', budget: 5000, spent: 2100, percentage: 42 },
        ],
    };
}

// ── Family ───────────────────────────────────────────────────────────────────

/**
 * BACKEND WIRE:
 *   api.getFamilyMembers()
 *   GET /api/family/members
 *   Response: { members: FamilyMember[] }
 */
export async function mockGetFamilyMembers(): Promise<{ members: FamilyMember[] }> {
    await delay();
    return {
        members: [
            {
                id: 'fam_001',
                name: 'Papa',
                role: 'Father',
                phone: '+91-98765-43210',
                age: 62,
                monthly_spend: 18500,
                is_at_risk: true,
                last_active: '30 min ago',
            },
            {
                id: 'fam_002',
                name: 'Maa',
                role: 'Mother',
                phone: '+91-98765-43211',
                age: 58,
                monthly_spend: 12000,
                is_at_risk: false,
                last_active: '2 hours ago',
            },
            {
                id: 'fam_003',
                name: 'Priya',
                role: 'Sister',
                phone: '+91-98765-43212',
                age: 24,
                monthly_spend: 9800,
                is_at_risk: false,
                last_active: 'Just now',
            },
        ],
    };
}
