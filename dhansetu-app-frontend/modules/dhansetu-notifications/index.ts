/**
 * dhansetu-notifications — JavaScript/TypeScript surface (Step 3)
 *
 * This is the module that React Native code imports.
 * It wraps the native Kotlin module (DhansetuNotificationsModule).
 *
 * Usage:
 *   import DhansetuNotifications from '../../modules/dhansetu-notifications';
 *
 *   // Check permission on app start
 *   const granted = DhansetuNotifications.hasPermission();
 *
 *   // If not granted, show a prompt/button that calls:
 *   DhansetuNotifications.requestPermission();
 *
 *   // Subscribe to real-time transaction events
 *   const subscription = DhansetuNotifications.addTransactionListener(tx => {
 *     console.log('₹' + tx.amount + ' paid to ' + tx.merchant);
 *     // show category modal, call API, etc.
 *   });
 *
 *   // Cleanup on unmount
 *   subscription.remove();
 */

import { EventEmitter, requireNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface DetectedTransaction {
  /** Amount in INR (e.g. 500.0) */
  amount: number;
  /** Merchant or recipient name (e.g. "Swiggy", "John@ybl") */
  merchant: string;
  /** Source payment app (e.g. "PhonePe", "Google Pay", "Bank SMS") */
  sourceApp: string;
  /** Unix timestamp in milliseconds when the notification was posted */
  timestamp: number;
  /** Full raw notification text for debugging / audit */
  rawText: string;
}

export type TransactionListener = (transaction: DetectedTransaction) => void;
export type Subscription = { remove: () => void };

// ── Module setup ───────────────────────────────────────────────────────────────

/**
 * On Android: loads the native DhansetuNotificationsModule.
 * On iOS/web: returns a no-op stub (this feature is Android-only).
 */
const nativeModule = Platform.OS === 'android'
  ? requireNativeModule('DhansetuNotifications')
  : null;

const emitter = nativeModule ? new EventEmitter(nativeModule) : null;

// ── API surface ────────────────────────────────────────────────────────────────

const DhansetuNotifications = {
  /**
   * Returns true if notification listener access is already granted.
   *
   * Call this on app startup (e.g. in `useEffect` on HomeScreen).
   * If false, show a one-time prompt and call `requestPermission()`.
   */
  hasPermission(): boolean {
    if (!nativeModule) return false;
    return nativeModule.hasPermission() as boolean;
  },

  /**
   * Opens Android's Notification Access settings screen.
   * The user manually toggles DhanSetu on.
   *
   * This is a one-time setup. After granting access, the
   * NotificationListenerService runs until explicitly revoked.
   */
  requestPermission(): void {
    nativeModule?.requestPermission();
  },

  /**
   * Subscribe to transaction events emitted by the native service.
   *
   * @param listener - Called each time a UPI payment notification is detected.
   * @returns A Subscription object — call `.remove()` to unsubscribe.
   */
  addTransactionListener(listener: TransactionListener): Subscription {
    if (!emitter) {
      // On non-Android: return a no-op subscription
      return { remove: () => {} };
    }
    const sub = emitter.addListener<DetectedTransaction>('TransactionDetected', listener);
    return {
      remove: () => sub.remove(),
    };
  },
} as const;

export default DhansetuNotifications;
