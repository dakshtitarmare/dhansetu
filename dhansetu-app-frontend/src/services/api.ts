// API Service — all backend calls centralized here
// Change BASE_URL to your deployed backend when ready

const BASE_URL = __DEV__
    ? 'http://localhost:8000'          // Local dev (same machine as Metro)
    : 'https://api.dhansetu.in';       // Production

class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = 'ApiError';
    }
}

async function request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    body?: unknown,
): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
        const res = await fetch(`${BASE_URL}${path}`, {
            method,
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal,
        });

        if (!res.ok) {
            const text = await res.text().catch(() => 'Unknown error');
            throw new ApiError(res.status, text);
        }

        return res.json() as Promise<T>;
    } finally {
        clearTimeout(timeout);
    }
}

export const api = {
    // ── Transactions ───────────────────────────────────────────────────────
    getTransactions: (limit = 30, category?: string) =>
        request<Transaction[]>('GET', `/api/transactions/?limit=${limit}${category ? `&category=${category}` : ''}`),

    addTransaction: (data: Partial<Transaction>) =>
        request<Transaction>('POST', '/api/transactions/', data),

    getTransactionSummary: () =>
        request<TransactionSummary>('GET', '/api/transactions/summary'),

    parseNotification: (notificationText: string, sourceApp: string) =>
        request<ParsedNotification>('POST', '/api/transactions/from-notification', {
            notification_text: notificationText,
            source_app: sourceApp,
        }),

    confirmNotification: (parsed: ParsedTransaction, category: string, note?: string) =>
        request<{ success: boolean; transaction: Transaction }>('POST', '/api/transactions/from-notification/confirm', {
            parsed,
            category,
            note,
        }),

    // ── Fraud ──────────────────────────────────────────────────────────────
    getFraudAlerts: () =>
        request<FraudAlert[]>('GET', '/api/fraud/alerts'),

    checkFraud: (data: { recipient: string; amount: number; description?: string }) =>
        request<FraudResult>('POST', '/api/fraud/check', data),

    getFraudStats: () =>
        request<FraudStats>('GET', '/api/fraud/stats'),

    // ── Budget ─────────────────────────────────────────────────────────────
    getBudgetOverview: () =>
        request<BudgetOverview>('GET', '/api/budget/overview'),

    getBudgetInsights: () =>
        request<{ insights: BudgetInsight[] }>('GET', '/api/budget/insights'),

    // ── Subscriptions ──────────────────────────────────────────────────────
    getSubscriptions: () =>
        request<{ subscriptions: Subscription[] }>('GET', '/api/subscriptions/'),

    scanEmail: () =>
        request<{ newly_found: number }>('POST', '/api/subscriptions/scan-email'),

    cancelSubscription: (id: string) =>
        request<{ success: boolean; message: string }>('POST', `/api/subscriptions/${id}/cancel`),

    // ── Family ─────────────────────────────────────────────────────────────
    getFamilyMembers: () =>
        request<{ members: FamilyMember[] }>('GET', '/api/family/members'),

    getFamilyActivity: () =>
        request<{ feed: ActivityItem[] }>('GET', '/api/family/activity'),

    emergencyBlock: (transactionId: string) =>
        request<{ success: boolean; message: string }>('POST', '/api/family/emergency-block', {
            transaction_id: transactionId,
            blocked_by: 'Self',
            reason: 'Emergency block initiated',
        }),

    // ── Voice ──────────────────────────────────────────────────────────────
    parseVoice: (transcript: string) =>
        request<VoiceParseResult>('POST', '/api/voice/parse', {
            transcript,
            language: 'hinglish',
            add_to_transactions: false,
        }),

    // ── Udhaar ─────────────────────────────────────────────────────────────
    getUdhaar: () =>
        request<UdhaarResponse>('GET', '/api/udhaar/'),

    addUdhaar: (data: { person_name: string; amount: number; direction: 'lent' | 'borrowed'; description?: string }) =>
        request<{ entry: UdhaarEntry }>('POST', '/api/udhaar/add', data),

    settleUdhaar: (id: string) =>
        request<{ success: boolean }>('POST', `/api/udhaar/${id}/settle`),

    remindUdhaar: (id: string) =>
        request<{ success: boolean; message_preview: string }>('POST', `/api/udhaar/${id}/remind`),

    // ── Tax ────────────────────────────────────────────────────────────────
    getTaxInsights: () =>
        request<TaxInsightsResponse>('GET', '/api/tax/insights'),

    get80CTracker: () =>
        request<Tax80CResponse>('GET', '/api/tax/80c-tracker'),
};

// ── Type Definitions ─────────────────────────────────────────────────────────

export interface Transaction {
    id: string;
    amount: number;
    recipient: string;
    category: string;
    source: string;
    description: string;
    timestamp: string;
    is_suspicious: boolean;
    risk_level: 'low' | 'medium' | 'high' | 'critical';
    risk_score: number;
    upi_id?: string;
}

export interface TransactionSummary {
    total_spent: number;
    transaction_count: number;
    suspicious_count: number;
    by_category: Record<string, number>;
    top_merchant: string;
}

export interface ParsedTransaction {
    id: string;
    amount: number;
    recipient: string;
    upi_id?: string;
    category: string;
    source: string;
    timestamp: string;
    is_suspicious: boolean;
    risk_level: string;
    risk_score: number;
}

export interface ParsedNotification {
    success: boolean;
    parsed: ParsedTransaction;
    dialog_data: {
        amount: number;
        recipient: string;
        upi_id?: string;
        suggested_category: string;
        is_suspicious: boolean;
        risk_level: string;
    };
}

export interface FraudAlert {
    id: string;
    transaction_id: string;
    risk_level: 'low' | 'medium' | 'high' | 'critical';
    risk_score: number;
    reasons: string[];
    amount: number;
    recipient: string;
    timestamp: string;
    recommendation: string;
    family_notified: boolean;
    status: 'active' | 'resolved';
}

export interface FraudResult {
    risk_level: string;
    risk_score: number;
    reasons: string[];
    recommendation: string;
    is_suspicious: boolean;
}

export interface FraudStats {
    total_alerts: number;
    blocked_amount: number;
    active_alerts: number;
}

export interface BudgetOverview {
    monthly_budget: number;
    spent_this_month: number;
    remaining: number;
    percentage_used: number;
    categories: BudgetCategory[];
}

export interface BudgetCategory {
    name: string;
    budget: number;
    spent: number;
    percentage: number;
}

export interface BudgetInsight {
    icon: string;
    text: string;
    type: 'warning' | 'action' | 'success';
}

export interface Subscription {
    id: string;
    name: string;
    amount: number;
    billing_cycle: string;
    last_billed: string;
    days_since_used: number;
    logo?: string;
    status: 'active' | 'cancelled';
}

export interface FamilyMember {
    id: string;
    name: string;
    role: string;
    phone: string;
    age: number;
    monthly_spend: number;
    is_at_risk: boolean;
    last_active: string;
}

export interface ActivityItem {
    id: string;
    actor: string;
    action: string;
    amount?: number;
    timestamp: string;
    type: 'danger' | 'warning' | 'success' | 'info';
    description: string;
}

export interface VoiceParseResult {
    success: boolean;
    parsed?: {
        amount: number;
        category: string;
        recipient?: string;
        confidence: number;
        transcript: string;
    };
    transcript?: string;
    error?: string;
}

export interface UdhaarEntry {
    id: string;
    person_name: string;
    amount: number;
    direction: 'lent' | 'borrowed';
    date: string;
    description: string;
    is_settled: boolean;
    whatsapp_reminded: boolean;
}

export interface UdhaarResponse {
    entries: UdhaarEntry[];
    lent: UdhaarEntry[];
    borrowed: UdhaarEntry[];
    total_lent: number;
    total_borrowed: number;
    net_receivable: number;
}

export interface TaxInsightsResponse {
    tax_insights: TaxInsight[];
    summary: {
        total_potential_saving: number;
        financial_year: string;
        days_to_deadline: number;
    };
}

export interface TaxInsight {
    section: string;
    description: string;
    amount_eligible: number;
    max_deduction: number;
    potential_saving: number;
}

export interface Tax80CResponse {
    limit: number;
    invested_this_year: number;
    remaining_to_invest: number;
    percentage_utilized: number;
    potential_saving: number;
}
