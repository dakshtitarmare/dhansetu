// ─────────────────────────────────────────────────────────────────────────────
// Notification Service — Updated (Step 4)
//
// HOW IT WORKS NOW:
//
//   1. On Android + custom dev build:
//      - Calls DhansetuNotifications.hasPermission()
//      - If not granted, opens notification access settings
//      - Subscribes to "TransactionDetected" events from the native Kotlin service
//      - On each event: shows optimistic UI modal immediately, then calls
//        the real backend API (POST /analyze-transaction) in the background
//      - When API responds with an AI category, updates the store
//
//   2. On Expo Go (no native module):
//      - Falls back to the mock notificationService behaviour
//      - triggerMockNotification() still works for demo
//
// BACKEND WIRE:
//   Replace API_BASE_URL below with your real API Gateway URL once deployed.
//   Format: https://<api-id>.execute-api.ap-south-1.amazonaws.com
// ─────────────────────────────────────────────────────────────────────────────

import { Platform } from 'react-native';
import { useNotificationStore, type ParsedPayment } from '../store/notificationStore';
import { mockParseNotification } from './mockApi';

// ── BACKEND WIRE: Replace this with your real API Gateway URL ────────────────
// After deploying the Lambda (Step 5-8), paste the URL here.
// Example: 'https://abc123def.execute-api.ap-south-1.amazonaws.com'
const API_BASE_URL = 'YOUR_API_GATEWAY_URL_HERE';

// The user ID — in production, pull this from your auth store / JWT
const getUserId = (): string => {
    // BACKEND WIRE: return useAuthStore.getState().user?.id ?? 'anonymous';
    return 'user_demo_001';
};

// ── Known payment app package → display name ──────────────────────────────────
const PAYMENT_APPS: Record<string, string> = {
    'com.phonepe.app': 'PhonePe',
    'com.google.android.apps.nbu.paisa.user': 'Google Pay',
    'net.one97.paytm': 'Paytm',
    'in.amazon.mShop.android.shopping': 'Amazon Pay',
};

// ── Amount + recipient extraction (used by triggerMockNotification) ───────────
function extractAmount(text: string): number {
    const match = text.match(/[₹Rs.]\s?(\d[\d,]*(?:\.\d{1,2})?)/i);
    if (!match) return 0;
    return parseFloat(match[1].replace(/,/g, ''));
}

function extractRecipient(text: string): string {
    const toMatch = text.match(/(?:\bto\b|\bpaid to\b|\bsent to\b)\s+([A-Za-z0-9@._\-\s]{2,30})/i);
    if (toMatch) return toMatch[1].trim();
    const upiMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z]+)/);
    if (upiMatch) return upiMatch[1];
    return 'Unknown';
}

// ── Send transaction to real backend API ──────────────────────────────────────
async function analyzeTransactionWithApi(
    amount: number,
    merchant: string,
    sourceApp: string,
    timestamp: number
): Promise<{ category: string } | null> {

    // If no API URL is configured, skip API call silently (mock-only mode)
    if (API_BASE_URL === 'YOUR_API_GATEWAY_URL_HERE') {
        console.log('[NotificationService] API_BASE_URL not set — running in mock mode');
        return null;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/analyze-transaction`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: getUserId(),
                amount,
                merchant,
                sourceApp,
                timestamp,
            }),
        });

        if (!response.ok) {
            console.warn('[NotificationService] API returned', response.status);
            return null;
        }

        const data = await response.json();
        // Response shape: { amount, merchant, category, sourceApp, transactionId }
        return { category: data.category ?? 'Other' };

    } catch (err) {
        console.warn('[NotificationService] API call failed:', err);
        return null;
    }
}

// ── Handle a detected payment (from native module OR mock) ────────────────────
async function handleDetectedTransaction(
    amount: number,
    merchant: string,
    sourceApp: string,
    timestamp: number,
    rawText: string,
) {
    const payment: ParsedPayment = {
        amount,
        recipient: merchant,
        sourceApp,
        rawText,
        timestamp: new Date(timestamp).toISOString(),
    };

    // 1. Show modal immediately (optimistic — don't wait for API)
    useNotificationStore.getState().setPendingPayment(payment);

    // 2. In background: call real backend for AI category
    const result = await analyzeTransactionWithApi(amount, merchant, sourceApp, timestamp);
    if (result?.category) {
        // Update the store with AI-suggested category
        // The modal will show this as the pre-selected category
        useNotificationStore.getState().setSuggestedCategory(result.category);
    }
}

// ── Subscription cleanup ──────────────────────────────────────────────────────
let activeSubscription: { remove: () => void } | null = null;
let listenerStarted = false;

// ── Start the native listener (requires custom dev build) ────────────────────
export async function startNotificationListener(): Promise<void> {
    if (Platform.OS !== 'android') return;
    if (listenerStarted) return;

    try {
        // Dynamic import so this doesn't crash in Expo Go
        const mod = await import('../../modules/dhansetu-notifications').catch(() => null);
        if (!mod) {
            console.log('[NotificationService] Native module not available (Expo Go). Use triggerMockNotification().');
            return;
        }

        const DhansetuNotifications = mod.default;

        // Check / request notification access permission
        const hasPermission = DhansetuNotifications.hasPermission();
        if (!hasPermission) {
            console.log('[NotificationService] No notification access — opening settings');
            DhansetuNotifications.requestPermission();
            // The user will grant access manually and re-open the app
            return;
        }

        // Subscribe to native events
        activeSubscription = DhansetuNotifications.addTransactionListener((tx) => {
            handleDetectedTransaction(
                tx.amount,
                tx.merchant,
                tx.sourceApp,
                tx.timestamp,
                tx.rawText,
            );
        });

        listenerStarted = true;
        console.log('[NotificationService] Native listener started ✓');

    } catch (e) {
        console.warn('[NotificationService] Failed to start native listener:', e);
    }
}

// Stop and clean up the listener (call on logout or app background)
export function stopNotificationListener(): void {
    activeSubscription?.remove();
    activeSubscription = null;
    listenerStarted = false;
}

// ── DEMO: manually fire a mock payment (Expo Go & automated testing) ──────────
export function triggerMockNotification(overrides?: Partial<ParsedPayment>): void {
    const mockNotifications = [
        { text: 'PhonePe: ₹450 paid to Swiggy. UPI Ref: 12345678', app: 'PhonePe' },
        { text: 'GPay: You paid ₹1,200 to Amazon. Ref: 987654', app: 'Google Pay' },
        { text: 'HDFC Bank: INR 3,500.00 debited from A/c to IRCTC Rail. Avl Bal: 12,450.50', app: 'Bank SMS' },
        { text: 'Paytm: ₹99 sent to netflix@axisbank for Netflix India.', app: 'Paytm' },
        { text: 'You paid ₹250 to BookMyShow via GPay.', app: 'Google Pay' },
    ];

    const pick = mockNotifications[Math.floor(Math.random() * mockNotifications.length)];
    const amount = extractAmount(pick.text);
    const recipient = extractRecipient(pick.text);

    const payment: ParsedPayment = {
        amount,
        recipient,
        sourceApp: pick.app,
        rawText: pick.text,
        timestamp: new Date().toISOString(),
        ...overrides,
    };

    // Show modal
    useNotificationStore.getState().setPendingPayment(payment);

    // Also fire the API call (if configured) even in mock mode, for testing
    analyzeTransactionWithApi(amount, recipient, pick.app, Date.now()).then((res) => {
        if (res?.category) {
            useNotificationStore.getState().setSuggestedCategory(res.category);
        }
    });
}
