package com.runtimeterror.dhansetu

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.text.TextUtils
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * DhansetuNotificationsModule — Step 3: React Native Bridge
 *
 * Expo Module that exposes two things to JavaScript:
 *
 *   1. Functions:
 *      - requestPermission()  → opens Android notification access settings
 *      - hasPermission()      → returns true/false
 *
 *   2. Events:
 *      - "TransactionDetected" → fired by TransactionListenerService
 *        with payload: { amount, merchant, sourceApp, timestamp, rawText }
 *
 * HOW THE EVENT BRIDGE WORKS:
 *   Since NotificationListenerService is a separate Android Service
 *   (not a React Native component), we use a companion object singleton
 *   to hold a reference to this module. The Service calls emitTransaction()
 *   which uses Expo's sendEvent() to push data to JS.
 *
 * USAGE IN REACT NATIVE:
 *   import DhansetuNotifications from '../modules/dhansetu-notifications';
 *   DhansetuNotifications.requestPermission();
 *   const listener = DhansetuNotifications.addTransactionListener(tx => {...});
 *   listener.remove(); // cleanup
 */
class DhansetuNotificationsModule : Module() {

    override fun definition() = ModuleDefinition {

        // Module name (used to identify it in JS via NativeModules)
        Name("DhansetuNotifications")

        // ── Events ──────────────────────────────────────────────────────────
        // Declaring the event allows React Native to subscribe via addListener
        Events("TransactionDetected")

        // ── Functions ────────────────────────────────────────────────────────

        /**
         * Opens Android's notification access settings screen.
         * The user must manually toggle DhanSetu on.
         * Call this once after first login.
         */
        Function("requestPermission") {
            val ctx = appContext.reactContext ?: return@Function
            val intent = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            ctx.startActivity(intent)
        }

        /**
         * Returns true if notification listener permission is already granted.
         * Use this to avoid prompting the user every time.
         */
        Function("hasPermission") -> Boolean {
            val ctx = appContext.reactContext ?: return@Function false
            isNotificationListenerEnabled(ctx)
        }

        // ── Module lifecycle ─────────────────────────────────────────────────

        OnCreate {
            // Register this module instance so TransactionListenerService can find it
            @Suppress("UNCHECKED_CAST")
            TransactionListenerService.moduleHolder =
                appContext.moduleRegistry.getModuleHolder("DhansetuNotifications")
                    as? expo.modules.kotlin.ModuleHolder<DhansetuNotificationsModule>
        }

        OnDestroy {
            TransactionListenerService.moduleHolder = null
        }
    }

    /**
     * Called by TransactionListenerService when a payment notification is parsed.
     * Sends the transaction payload to the JS event listener.
     */
    fun emitTransaction(parsed: TransactionParser.ParsedTransaction) {
        sendEvent(
            "TransactionDetected",
            mapOf(
                "amount"    to parsed.amount,
                "merchant"  to parsed.merchant,
                "sourceApp" to parsed.sourceApp,
                "timestamp" to parsed.timestamp,
                "rawText"   to parsed.rawText
            )
        )
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    /**
     * Checks if this app is listed as an active notification listener.
     * Android stores enabled listeners as a colon-separated string in
     * secure settings: "pkg/ServiceClass:pkg2/ServiceClass2:..."
     */
    private fun isNotificationListenerEnabled(context: Context): Boolean {
        val enabledListeners = Settings.Secure.getString(
            context.contentResolver,
            "enabled_notification_listeners"
        ) ?: return false

        val flat = TextUtils.SimpleStringSplitter(':')
        flat.setString(enabledListeners)

        val targetComponent = ComponentName(
            context,
            TransactionListenerService::class.java
        )

        flat.forEach { component ->
            if (ComponentName.unflattenFromString(component) == targetComponent) {
                return true
            }
        }
        return false
    }
}
