// Notification Transaction Store
// Holds a "pending" transaction parsed from a payment notification,
// waiting for the user to assign a category via the picker modal.

import { create } from 'zustand';

export interface ParsedPayment {
    amount: number;
    recipient: string;
    upiId?: string;
    sourceApp: string;     // 'PhonePe' | 'GPay' | 'Paytm' | 'Bank SMS' | etc.
    rawText: string;       // Original notification body (for debugging)
    timestamp: string;     // ISO8601
}

interface NotificationState {
    // The latest parsed payment that needs a category from the user
    pendingPayment: ParsedPayment | null;

    // Show/hide the category picker modal
    isModalVisible: boolean;

    // AI-suggested category from Bedrock (shown pre-selected in the modal)
    // null until the API responds; user can always override it
    suggestedCategory: string | null;

    // Action — called by notificationService when a payment is detected
    setPendingPayment: (payment: ParsedPayment) => void;

    // Action — called when Bedrock API returns with a category suggestion
    setSuggestedCategory: (category: string) => void;

    // Action — called when user picks a category or dismisses
    clearPendingPayment: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
    pendingPayment: null,
    isModalVisible: false,
    suggestedCategory: null,

    setPendingPayment: (payment) =>
        set({ pendingPayment: payment, isModalVisible: true, suggestedCategory: null }),

    setSuggestedCategory: (category) =>
        set({ suggestedCategory: category }),

    clearPendingPayment: () =>
        set({ pendingPayment: null, isModalVisible: false, suggestedCategory: null }),
}));
