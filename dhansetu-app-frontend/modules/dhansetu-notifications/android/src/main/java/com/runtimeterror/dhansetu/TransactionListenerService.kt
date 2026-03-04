package com.runtimeterror.dhansetu

import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import android.util.Log
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.ModuleHolder

/**
 * TransactionListenerService — Step 1
 *
 * Android NotificationListenerService that intercepts notifications from
 * UPI payment apps (PhonePe, Google Pay, Paytm) and bank SMS apps.
 *
 * Lifecycle:
 *   - Android binds this service after the user grants Notification Access
 *     (Settings → Notifications → Notification Access → DhanSetu).
 *   - onNotificationPosted() is called for every notification on the device.
 *   - We parse it via TransactionParser. If it's a payment, we emit
 *     a "TransactionDetected" event to React Native.
 *
 * IMPORTANT: This service is declared in the Android manifest with
 * BIND_NOTIFICATION_LISTENER_SERVICE permission (already in app.json).
 * The user MUST grant notification access manually the first time.
 */
class TransactionListenerService : NotificationListenerService() {

    companion object {
        private const val TAG = "DhanSetuNLS"

        // Package names we care about — others are ignored immediately
        private val WATCHED_PACKAGES = setOf(
            "com.phonepe.app",
            "com.google.android.apps.nbu.paisa.user",
            "net.one97.paytm",
            "in.amazon.mShop.android.shopping",
            "com.sbi.lotusintouch",
            "com.google.android.apps.messaging",  // Bank SMS via default SMS app
            "org.telegram.messenger"               // Some banks send via Telegram
        )

        // Singleton reference so DhansetuNotificationsModule can access the module holder
        var moduleHolder: ModuleHolder<DhansetuNotificationsModule>? = null
    }

    // ── Service lifecycle ─────────────────────────────────────────────────────

    override fun onListenerConnected() {
        super.onListenerConnected()
        Log.i(TAG, "NotificationListenerService connected ✓")
    }

    override fun onListenerDisconnected() {
        super.onListenerDisconnected()
        Log.w(TAG, "NotificationListenerService disconnected")
    }

    // ── Core callback — fires for every notification ──────────────────────────

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        sbn ?: return

        val packageName = sbn.packageName ?: return

        // Fast path: skip unknown apps without doing any work
        if (packageName !in WATCHED_PACKAGES) return

        // Extract title + body text from notification extras
        val extras = sbn.notification?.extras ?: return
        val title = extras.getString("android.title") ?: ""
        val text  = extras.getCharSequence("android.text")?.toString() ?: ""

        if (title.isBlank() && text.isBlank()) return

        Log.d(TAG, "Notification from $packageName: $title | $text")

        // Parse the notification
        val parsed = TransactionParser.parse(
            packageName = packageName,
            title       = title,
            body        = text,
            timestamp   = sbn.postTime
        ) ?: return  // null = not a payment notification, skip silently

        Log.i(TAG, "Payment detected: ₹${parsed.amount} to ${parsed.merchant} via ${parsed.sourceApp}")

        // Emit event to React Native
        emitTransactionEvent(parsed)
    }

    // ── Emit to React Native ──────────────────────────────────────────────────

    private fun emitTransactionEvent(parsed: TransactionParser.ParsedTransaction) {
        // The module holder is set by DhansetuNotificationsModule when it registers
        val module = moduleHolder?.get() ?: run {
            Log.w(TAG, "Module not registered yet — dropping event")
            return
        }
        module.emitTransaction(parsed)
    }
}
