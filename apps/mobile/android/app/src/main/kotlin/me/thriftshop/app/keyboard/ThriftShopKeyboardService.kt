package me.thriftshop.app.keyboard

import android.inputmethodservice.InputMethodService
import android.inputmethodservice.Keyboard
import android.inputmethodservice.KeyboardView
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputConnection
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Button
import android.widget.HorizontalScrollView
import android.view.Gravity
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.content.SharedPreferences
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.util.TypedValue
import org.json.JSONArray
import org.json.JSONObject

/**
 * ThriftShop Custom Keyboard Service
 * 
 * An Android IME (Input Method Editor) that suggests promo codes
 * when the user is typing in promo code fields.
 * 
 * This works in ANY app, even without AccessibilityService!
 */
class ThriftShopKeyboardService : InputMethodService() {

    companion object {
        private const val TAG = "ThriftShopKeyboard"
        private const val PREFS_NAME = "thriftshop_keyboard"
        private const val KEY_CACHED_CODES = "cached_codes"
    }

    private var suggestionsContainer: LinearLayout? = null
    private var mainKeyboardView: View? = null
    private var currentMerchant: String? = null
    private var cachedCodes: List<PromoCode> = emptyList()
    private lateinit var prefs: SharedPreferences

    // Promo code data class
    data class PromoCode(
        val code: String,
        val discount: String,
        val merchant: String,
        val successRate: Int
    )

    // ============================================
    // LIFECYCLE
    // ============================================

    override fun onCreate() {
        super.onCreate()
        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
        loadCachedCodes()
    }

    override fun onCreateInputView(): View {
        // Create the main keyboard layout
        val rootLayout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#1F2937")) // Dark background
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        }

        // Suggestions bar (codes will appear here)
        suggestionsContainer = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(dpToPx(8), dpToPx(8), dpToPx(8), dpToPx(8))
            setBackgroundColor(Color.parseColor("#111827"))
            visibility = View.GONE
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        }

        val scrollView = HorizontalScrollView(this).apply {
            addView(suggestionsContainer)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        }
        rootLayout.addView(scrollView)

        // Main keyboard area with ThriftShop button and switch keyboard button
        mainKeyboardView = createMainKeyboardView()
        rootLayout.addView(mainKeyboardView)

        return rootLayout
    }

    private fun createMainKeyboardView(): View {
        return LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(dpToPx(8), dpToPx(8), dpToPx(8), dpToPx(12))
            gravity = Gravity.CENTER
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dpToPx(56)
            )

            // ThriftShop button
            val thriftShopButton = createButton("🏷️ ThriftShop", Color.parseColor("#8B5CF6")) {
                showAllCodes()
            }
            addView(thriftShopButton, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.MATCH_PARENT, 1f).apply {
                marginEnd = dpToPx(8)
            })

            // Switch keyboard button
            val switchButton = createButton("🌐", Color.parseColor("#374151")) {
                switchToNextInputMethod()
            }
            addView(switchButton, LinearLayout.LayoutParams(dpToPx(56), LinearLayout.LayoutParams.MATCH_PARENT))
        }
    }

    private fun createButton(text: String, bgColor: Int, onClick: () -> Unit): Button {
        return Button(this).apply {
            this.text = text
            setTextColor(Color.WHITE)
            textSize = 14f
            isAllCaps = false
            background = createRoundedBackground(bgColor)
            setOnClickListener { onClick() }
        }
    }

    private fun createRoundedBackground(color: Int): GradientDrawable {
        return GradientDrawable().apply {
            setColor(color)
            cornerRadius = dpToPx(8).toFloat()
        }
    }

    // ============================================
    // INPUT HANDLING
    // ============================================

    override fun onStartInputView(info: EditorInfo, restarting: Boolean) {
        super.onStartInputView(info, restarting)

        // Detect if this is a promo code field
        val isPromoField = isPromoCodeField(info)
        
        // Try to detect merchant from package name
        currentMerchant = detectMerchantFromPackage(info.packageName)

        if (isPromoField || currentMerchant != null) {
            showCodeSuggestions()
        } else {
            hideSuggestions()
        }

        // Log for analytics
        logFieldDetection(info.packageName, isPromoField)
    }

    private fun isPromoCodeField(info: EditorInfo): Boolean {
        val hintText = info.hintText?.toString()?.lowercase() ?: ""
        val label = info.label?.toString()?.lowercase() ?: ""
        
        val promoKeywords = listOf(
            // English
            "promo", "coupon", "discount", "voucher", "code", "gift",
            // French
            "reduction", "remise", "bon", "offre",
            // German
            "gutschein", "rabatt",
            // Spanish
            "descuento", "cupon", "oferta",
            // Italian
            "sconto", "buono",
            // Portuguese
            "cupom", "desconto"
        )

        return promoKeywords.any { keyword ->
            hintText.contains(keyword) || label.contains(keyword)
        }
    }

    private fun detectMerchantFromPackage(packageName: String?): String? {
        if (packageName == null) return null

        val packageToMerchant = mapOf(
            "com.amazon" to "amazon",
            "com.zalando" to "zalando.com",
            "com.asos" to "asos.com",
            "com.nike" to "nike.com",
            "com.hm" to "hm.com",
            "com.shein" to "shein.com",
            "com.booking" to "booking.com",
            "com.ubercab" to "ubereats.com",
            "com.deliveroo" to "deliveroo.fr",
            "com.sephora" to "sephora.fr",
            "com.fnac" to "fnac.com",
            "com.cdiscount" to "cdiscount.com",
            "fr.vente.privee" to "veepee.fr",
            "com.showroomprive" to "showroomprive.com"
        )

        return packageToMerchant.entries.find { packageName.contains(it.key) }?.value
    }

    // ============================================
    // CODE SUGGESTIONS
    // ============================================

    private fun showCodeSuggestions() {
        val container = suggestionsContainer ?: return
        container.removeAllViews()

        // Filter codes for current merchant
        val relevantCodes = if (currentMerchant != null) {
            cachedCodes.filter { it.merchant.contains(currentMerchant!!, ignoreCase = true) }
        } else {
            cachedCodes.take(5) // Show top 5 codes
        }

        if (relevantCodes.isEmpty()) {
            container.visibility = View.GONE
            return
        }

        // Add code buttons
        relevantCodes.forEach { code ->
            val codeButton = createCodeButton(code)
            container.addView(codeButton)
        }

        container.visibility = View.VISIBLE
    }

    private fun createCodeButton(code: PromoCode): Button {
        return Button(this).apply {
            text = "${code.code} • ${code.discount}"
            setTextColor(Color.parseColor("#8B5CF6"))
            textSize = 13f
            isAllCaps = false
            setPadding(dpToPx(12), dpToPx(8), dpToPx(12), dpToPx(8))
            
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#8B5CF620"))
                setStroke(dpToPx(1), Color.parseColor("#8B5CF650"))
                cornerRadius = dpToPx(8).toFloat()
            }

            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                marginEnd = dpToPx(8)
            }

            setOnClickListener {
                insertCode(code.code)
            }
        }
    }

    private fun hideSuggestions() {
        suggestionsContainer?.visibility = View.GONE
    }

    private fun showAllCodes() {
        // Show all cached codes regardless of merchant
        val container = suggestionsContainer ?: return
        container.removeAllViews()

        if (cachedCodes.isEmpty()) {
            // Show "no codes" message
            val noCodesText = TextView(this).apply {
                text = "Pas de codes disponibles. Visitez thriftshop.me!"
                setTextColor(Color.parseColor("#9CA3AF"))
                textSize = 12f
                setPadding(dpToPx(16), dpToPx(8), dpToPx(16), dpToPx(8))
            }
            container.addView(noCodesText)
        } else {
            cachedCodes.take(10).forEach { code ->
                val codeButton = createCodeButton(code)
                container.addView(codeButton)
            }
        }

        container.visibility = View.VISIBLE
    }

    // ============================================
    // CODE INSERTION
    // ============================================

    private fun insertCode(code: String) {
        val inputConnection = currentInputConnection ?: return
        
        // Insert the code
        inputConnection.commitText(code, 1)
        
        // Vibrate for feedback
        try {
            val vibrator = getSystemService(VIBRATOR_SERVICE) as? android.os.Vibrator
            vibrator?.vibrate(50)
        } catch (e: Exception) {
            Log.w(TAG, "Vibration not available")
        }

        // Track usage
        trackCodeUsage(code)

        // Optionally hide suggestions after insertion
        hideSuggestions()
    }

    private fun switchToNextInputMethod() {
        try {
            switchInputMethod(null)
        } catch (e: Exception) {
            Log.e(TAG, "Error switching input method", e)
        }
    }

    // ============================================
    // DATA MANAGEMENT
    // ============================================

    private fun loadCachedCodes() {
        try {
            val codesJson = prefs.getString(KEY_CACHED_CODES, "[]") ?: "[]"
            val jsonArray = JSONArray(codesJson)
            
            cachedCodes = (0 until jsonArray.length()).map { i ->
                val obj = jsonArray.getJSONObject(i)
                PromoCode(
                    code = obj.getString("code"),
                    discount = obj.optString("discount", ""),
                    merchant = obj.optString("merchant", ""),
                    successRate = obj.optInt("successRate", 80)
                )
            }
            
            Log.d(TAG, "Loaded ${cachedCodes.size} cached codes")
        } catch (e: Exception) {
            Log.e(TAG, "Error loading cached codes", e)
            cachedCodes = emptyList()
        }
    }

    /**
     * Called by the main app to sync codes to the keyboard
     */
    fun updateCachedCodes(codes: List<PromoCode>) {
        try {
            val jsonArray = JSONArray()
            codes.forEach { code ->
                val obj = JSONObject().apply {
                    put("code", code.code)
                    put("discount", code.discount)
                    put("merchant", code.merchant)
                    put("successRate", code.successRate)
                }
                jsonArray.put(obj)
            }

            prefs.edit().putString(KEY_CACHED_CODES, jsonArray.toString()).apply()
            cachedCodes = codes
            
            Log.d(TAG, "Updated ${codes.size} cached codes")
        } catch (e: Exception) {
            Log.e(TAG, "Error updating cached codes", e)
        }
    }

    // ============================================
    // ANALYTICS
    // ============================================

    private fun logFieldDetection(packageName: String?, isPromoField: Boolean) {
        // Send to API for analytics
        // This helps identify new merchants and improve detection
        Handler(Looper.getMainLooper()).post {
            try {
                // In production, send to API
                Log.d(TAG, "Field detected - package: $packageName, isPromo: $isPromoField")
            } catch (e: Exception) {
                Log.w(TAG, "Error logging field detection", e)
            }
        }
    }

    private fun trackCodeUsage(code: String) {
        Handler(Looper.getMainLooper()).post {
            try {
                // Track in SharedPreferences for sync
                val usageKey = "usage_history"
                val historyJson = prefs.getString(usageKey, "[]") ?: "[]"
                val history = JSONArray(historyJson)
                
                val usage = JSONObject().apply {
                    put("code", code)
                    put("merchant", currentMerchant ?: "unknown")
                    put("timestamp", System.currentTimeMillis())
                }
                history.put(usage)
                
                // Keep last 100 usages
                val trimmedHistory = if (history.length() > 100) {
                    JSONArray().apply {
                        for (i in history.length() - 100 until history.length()) {
                            put(history.get(i))
                        }
                    }
                } else {
                    history
                }
                
                prefs.edit().putString(usageKey, trimmedHistory.toString()).apply()
                
                Log.d(TAG, "Code usage tracked: $code")
            } catch (e: Exception) {
                Log.w(TAG, "Error tracking code usage", e)
            }
        }
    }

    // ============================================
    // UTILITIES
    // ============================================

    private fun dpToPx(dp: Int): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            dp.toFloat(),
            resources.displayMetrics
        ).toInt()
    }
}























