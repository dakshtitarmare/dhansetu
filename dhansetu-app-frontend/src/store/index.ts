// Zustand global store — auth state + app-wide UI state
import { create } from 'zustand';

interface User {
    id: string;
    name: string;
    phone: string;
    avatar?: string;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isOnboarded: boolean;
    // Mock auth actions
    setUser: (user: User) => void;
    logout: () => void;
    setOnboarded: () => void;
}

interface AppState {
    activeAlert: boolean;
    alertCount: number;
    setActiveAlert: (v: boolean) => void;
    setAlertCount: (n: number) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isOnboarded: false,

    setUser: (user) => set({ user, isAuthenticated: true }),

    logout: () => set({ user: null, isAuthenticated: false }),

    setOnboarded: () => set({ isOnboarded: true }),
}));

export const useAppStore = create<AppState>((set) => ({
    activeAlert: true,     // Pre-set to true for demo (there's a fraud alert)
    alertCount: 1,
    setActiveAlert: (v) => set({ activeAlert: v }),
    setAlertCount: (n) => set({ alertCount: n }),
}));

// Mock seed data — matches what backend returns
export const MOCK_TRANSACTIONS = [
    { id: 'txn_001', amount: 50000, recipient: '+91-9999888877', category: 'Unknown', source: 'GPay', description: 'Unknown Transfer', timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), is_suspicious: true, risk_level: 'critical', risk_score: 95 },
    { id: 'txn_002', amount: 450, recipient: 'Swiggy', category: 'Food', source: 'PhonePe', description: 'Biryani order', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), is_suspicious: false, risk_level: 'low', risk_score: 5 },
    { id: 'txn_003', amount: 2400, recipient: 'MSEB Electricity', category: 'Bills', source: 'Paytm', description: 'Monthly electricity', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), is_suspicious: false, risk_level: 'low', risk_score: 2 },
    { id: 'txn_004', amount: 80, recipient: 'Auto Rikshaw', category: 'Transport', source: 'GPay', description: 'Daily commute', timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(), is_suspicious: false, risk_level: 'low', risk_score: 0 },
    { id: 'txn_005', amount: 799, recipient: 'Netflix', category: 'Entertainment', source: 'GPay', description: 'Monthly subscription', timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(), is_suspicious: false, risk_level: 'low', risk_score: 3 },
    { id: 'txn_006', amount: 350, recipient: 'Apollo Pharmacy', category: 'Health', source: 'PhonePe', description: 'Medicines', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), is_suspicious: false, risk_level: 'low', risk_score: 0 },
];

export const MOCK_SUMMARY = {
    total_spent: 54079,
    transaction_count: 24,
    suspicious_count: 1,
    by_category: { Food: 3200, Transport: 1800, Bills: 4500, Entertainment: 1598, Health: 980, Shopping: 2100 },
    top_merchant: 'Swiggy',
};

export const MOCK_FRAUD_ALERTS = [
    { id: 'alert_001', transaction_id: 'txn_001', risk_level: 'critical', risk_score: 95, reasons: ['Midnight transfer', 'Unknown recipient', 'Amount exceeds average 10x'], amount: 50000, recipient: '+91-9999888877', timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), recommendation: 'Block immediately and verify with family', family_notified: true, status: 'active' },
];

export const MOCK_FAMILY = [
    { id: 'fam_001', name: 'Papa', role: 'Father', phone: '+91-98765-43210', age: 62, monthly_spend: 18500, spent: 18500, budget: 20000, risk_flags: 2, is_at_risk: true, last_active: '30 min ago', recent_activity: [{ desc: 'Sent ₹50,000 to Unknown', type: 'alert' }] },
    { id: 'fam_002', name: 'Maa', role: 'Mother', phone: '+91-98765-43211', age: 58, monthly_spend: 12000, spent: 12000, budget: 15000, risk_flags: 0, is_at_risk: false, last_active: '2 hours ago', recent_activity: [{ desc: 'Apollo Pharmacy — ₹350', type: 'txn' }] },
    { id: 'fam_003', name: 'Priya', role: 'Sister', phone: '+91-98765-43212', age: 24, monthly_spend: 9800, spent: 9800, budget: 15000, risk_flags: 0, is_at_risk: false, last_active: 'Just now', recent_activity: [{ desc: 'Swiggy — ₹450', type: 'txn' }] },
];
