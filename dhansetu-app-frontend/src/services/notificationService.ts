// ─────────────────────────────────────────────────────────────────────────────
// Notification Service — Android Payment Listener
//
// WHAT THIS DOES:
//   1. Requests Android notification access permission
//   2. Listens for notifications from payment apps (PhonePe, GPay, Paytm)
//      and bank SMS alerts using react-native-notification-listener
//   3. Parses amount + recipient via regex
//   4. Pushes parsed payment to useNotificationStore → shows category modal
//
// IMPORTANT:
//   react-native-notification-listener requires a CUSTOM DEV BUILD (not Expo Go)
//   because it uses a native Android NotificationListenerService.
//   Build with: eas build --profile development --platform android
//
// FOR EXPO GO DEMO: use triggerMockNotification() instead, which bypasses the
//   native listener and directly fires the modal with a fake payment.
//
// BACKEND WIRE:
//   When backend is ready, replace mockParseNotification() with:
//     import { api } from './api';
//     const result = await api.parseNotification(notificationText, sourceApp);
// ─────────────────────────────────────────────────────────────────────────────

import { Platform } from 'react-native';
import { useNotificationStore, type ParsedPayment } from '../store/notificationStore';
import { mockParseNotification } from './mockApi';

// ── Known payment app package names + display names ──────────────────────────
const PAYMENT_APPS: Record<string, string> = {
    'com.phonepe.app': 'PhonePe',
    'com.google.android.apps.nbu.paisa.user': 'Google Pay',
    'net.one97.paytm': 'Paytm',
    'in.amazon.mShop.android.shopping': 'Amazon Pay',
};

// Regex to detect bank debit SMS
const BANK_SMS_PATTERNS = [
    /debited|deducted|paid|sent|transferred/i,
    /[₹Rs.]\s?\d[\d,]*/i,
];

// ── Amount extraction ─────────────────────────────────────────────────────────
function extractAmount(text: string): number {
    const match = text.match(/[₹Rs.]\s?(\d[\d,]*(?:\.\d{1,2})?)/i);
    if (!match) return 0;
    return parseFloat(match[1].replace(/,/g, ''));
}

// ── Recipient extraction ──────────────────────────────────────────────────────
function extractRecipient(text: string): string {
    // Try "to XYZ" pattern
    const toMatch = text.match(/(?:\bto\b|\bpaid to\b|\bsent to\b)\s+([A-Za-z0-9@._\-\s]{2,30})/i);
    if (toMatch) return toMatch[1].trim();

    // Fallback: try UPI ID
    const upiMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z]+)/);
    if (upiMatch) return upiMatch[1];

    return 'Unknown';
}

// ── Is this a payment notification? ──────────────────────────────────────────
function isPaymentNotification(packageName: string, title: string, text: string): boolean {
    if (PAYMENT_APPS[packageName]) return true;

    // Bank SMS that contains debit keywords + amount
    const hasBankKeyword = BANK_SMS_PATTERNS[0].test(title + ' ' + text);
    const hasAmount = BANK_SMS_PATTERNS[1].test(text);
    return hasBankKeyword && hasAmount;
}

// ── Core handler — called when any notification arrives ──────────────────────
async function handleNotification(
    packageName: string,
    title: string,
    text: string,
) {
    if (!isPaymentNotification(packageName, title, text)) return;

    const sourceApp = PAYMENT_APPS[packageName] ?? 'Bank SMS';
    const fullText = `${title} ${text}`;

    // BACKEND WIRE: replace mockParseNotification with api.parseNotification(fullText, sourceApp)
    const result = await mockParseNotification(fullText, sourceApp);
    if (!result.success || !result.parsed) return;

    const payment: ParsedPayment = {
        amount: result.parsed.amount,
        recipient: result.parsed.recipient,
        upiId: result.parsed.upi_id,
        sourceApp,
        rawText: fullText,
        timestamp: new Date().toISOString(),
    };

    // Push to store → triggers TransactionCategoryModal
    useNotificationStore.getState().setPendingPayment(payment);
}

// ── Start the native listener (requires custom dev build) ────────────────────
let listenerStarted = false;

export async function startNotificationListener(): Promise<void> {
    if (Platform.OS !== 'android') return;
    if (listenerStarted) return;

    try {
        // Dynamically import so the module doesn't crash on Expo Go or iOS
        const RNNotificationListener = await import('react-native-notification-listener')
            .then((m) => m.default)
            .catch(() => null);

        if (!RNNotificationListener) {
            console.log('[NotificationService] react-native-notification-listener not available (Expo Go). Use triggerMockNotification() for demo.');
            return;
        }

        const hasPermission = await RNNotificationListener.getPermissionStatus();
        if (hasPermission !== 'authorized') {
            await RNNotificationListener.requestPermission();
        }

        RNNotificationListener.startListening((notification: {
            packageName: string;
            title: string;
            text: string;
        }) => {
            handleNotification(notification.packageName, notification.title, notification.text);
        });

        listenerStarted = true;
        console.log('[NotificationService] Listener started.');
    } catch (e) {
        console.warn('[NotificationService] Failed to start:', e);
    }
}

// ── DEMO / EXPO GO: manually fire a mock payment notification ────────────────
// Call this from a button in the UI to demonstrate the full pipeline
export function triggerMockNotification(overrides?: Partial<ParsedPayment>): void {
    const mockNotifications = [
        { text: 'PhonePe: ₹450 paid to Swiggy. UPI Ref: 12345678', app: 'PhonePe' },
        { text: 'GPay: You paid ₹1,200 to Amazon. Ref: 987654', app: 'Google Pay' },
        { text: 'HDFC Bank: INR 3,500.00 debited from A/c to IRCTC Rail. Avl Bal: 12,450.50', app: 'Bank SMS' },
        { text: 'Paytm: ₹99 sent to netflix@axisbank for Netflix India.', app: 'Paytm' },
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

    useNotificationStore.getState().setPendingPayment(payment);
}
