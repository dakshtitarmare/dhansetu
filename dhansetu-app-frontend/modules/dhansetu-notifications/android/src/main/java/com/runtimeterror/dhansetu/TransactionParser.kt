package com.runtimeterror.dhansetu

/**
 * TransactionParser — Step 2
 *
 * Parses raw UPI notification text into a structured ParsedTransaction.
 *
 * Supported formats (in order of priority):
 *   1. "Paid ₹500 to Swiggy"
 *   2. "You paid ₹1,200 to Amazon"
 *   3. "₹150 paid to Uber"
 *   4. "Sent ₹300 to Zomato"
 *   5. "INR 500.00 debited ... to IRCTC" (bank SMS)
 *   6. "Rs. 500 transferred to SBI" (legacy bank format)
 *
 * Returns null if no payment pattern is detected.
 */
object TransactionParser {

    // ── Known payment app package → display name ──────────────────────────────
    private val PAYMENT_APPS = mapOf(
        "com.phonepe.app"                          to "PhonePe",
        "com.google.android.apps.nbu.paisa.user"  to "Google Pay",
        "net.one97.paytm"                          to "Paytm",
        "in.amazon.mShop.android.shopping"         to "Amazon Pay",
        "com.upi.axispay"                          to "Axis Pay",
        "com.freecharge.android"                   to "Freecharge"
    )

    // ── Regex patterns for amount extraction ──────────────────────────────────
    // Matches: ₹500, ₹1,000, ₹1,000.50, INR 500.00, Rs. 500, Rs 500
    private val AMOUNT_PATTERNS = listOf(
        Regex("""₹\s?([\d,]+(?:\.\d{1,2})?)"""),
        Regex("""(?:INR|Rs\.?)\s?([\d,]+(?:\.\d{1,2})?)""", RegexOption.IGNORE_CASE)
    )

    // ── Regex patterns for merchant/recipient extraction ───────────────────────
    // Priority order — first match wins
    private val MERCHANT_PATTERNS = listOf(
        // "paid to Swiggy", "sent to Amazon", "transferred to IRCTC"
        Regex("""(?:paid to|sent to|transferred to|payment to)\s+([A-Za-z0-9&@._\- ]{2,40})""", RegexOption.IGNORE_CASE),
        // "to Swiggy" after amount — e.g. "₹500 to Swiggy"
        Regex("""₹[\d,.]+ to\s+([A-Za-z0-9&@._\- ]{2,40})""", RegexOption.IGNORE_CASE),
        // UPI ID: swiggy@icici
        Regex("""([a-zA-Z0-9._-]{2,30}@[a-zA-Z]{2,20})""")
    )

    // ── Keywords that confirm this is a debit/payment notification ────────────
    private val PAYMENT_KEYWORDS = Regex(
        """paid|payment|debited|transferred|sent|₹|INR|UPI""",
        RegexOption.IGNORE_CASE
    )

    // ─────────────────────────────────────────────────────────────────────────

    data class ParsedTransaction(
        val amount: Double,
        val merchant: String,
        val sourceApp: String,
        val timestamp: Long,
        val rawText: String,
        val isPayment: Boolean
    )

    /**
     * Main entry point.
     * @param packageName Android package name of the notification source app
     * @param title       Notification title
     * @param body        Notification body text
     * @param timestamp   System time when the notification was posted (epoch ms)
     * @return ParsedTransaction if this looks like a payment, null otherwise
     */
    fun parse(
        packageName: String,
        title: String,
        body: String,
        timestamp: Long
    ): ParsedTransaction? {

        val fullText = "$title $body".trim()

        // 1. Quick gate — must look like a payment notification
        if (!isPaymentNotification(packageName, fullText)) return null

        // 2. Extract amount (required — bail if not found)
        val amount = extractAmount(fullText) ?: return null

        // 3. Extract merchant (best effort — use "Unknown" if nothing matches)
        val merchant = extractMerchant(fullText) ?: "Unknown Merchant"

        // 4. Resolve source app display name
        val sourceApp = PAYMENT_APPS[packageName] ?: "Bank SMS"

        return ParsedTransaction(
            amount   = amount,
            merchant = cleanMerchant(merchant),
            sourceApp = sourceApp,
            timestamp = timestamp,
            rawText  = fullText,
            isPayment = true
        )
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private fun isPaymentNotification(packageName: String, text: String): Boolean {
        // Known payment apps are always included
        if (packageName in PAYMENT_APPS) return true
        // Bank SMS — must contain payment keywords + an amount
        return PAYMENT_KEYWORDS.containsMatchIn(text) && extractAmount(text) != null
    }

    private fun extractAmount(text: String): Double? {
        for (pattern in AMOUNT_PATTERNS) {
            val match = pattern.find(text) ?: continue
            val raw = match.groupValues[1].replace(",", "")
            return raw.toDoubleOrNull()
        }
        return null
    }

    private fun extractMerchant(text: String): String? {
        for (pattern in MERCHANT_PATTERNS) {
            val match = pattern.find(text) ?: continue
            val value = match.groupValues[1].trim()
            if (value.isNotBlank()) return value
        }
        return null
    }

    /** Remove trailing punctuation and extra whitespace from merchant name */
    private fun cleanMerchant(raw: String): String {
        return raw
            .trimEnd('.', ',', ' ', '\n')
            .replace(Regex("\\s+"), " ")
            .take(50) // cap at 50 chars
    }
}
