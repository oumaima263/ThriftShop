package me.thriftshop.app.accessibility

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Toast
import androidx.core.app.NotificationCompat
import kotlinx.coroutines.*
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.Date
import me.thriftshop.app.accessibility.ConversionTracker

/**
 * CouponAccessibilityService
 * 
 * This Accessibility Service monitors app screens for coupon/promo code input fields
 * and automatically injects the best available coupon code from ThriftShop's database.
 * 
 * Features:
 * - Detects coupon input fields by ID, text, or hint patterns
 * - Fetches best coupon from ThriftShop API based on current app
 * - Auto-injects coupon code using ACTION_SET_TEXT
 * - Shows overlay notification when coupon is available
 * - Respects user privacy - only activates on checkout/coupon screens
 */
class CouponAccessibilityService : AccessibilityService() {

    companion object {
        private const val TAG = "ThriftShopCoupon"
        
        // API endpoint for fetching coupons
        private const val API_BASE_URL = "https://api.thriftshop.me"
        
        // Keywords to identify coupon input fields
        private val COUPON_KEYWORDS = listOf(
            "promo", "coupon", "code", "voucher", "discount", 
            "gutschein", "rabatt", "codigo", "cupom", "bon",
            "reduction", "remise", "codice", "sconto"
        )
        
        // Package names we should monitor (shopping apps)
        private val MONITORED_PACKAGES = setOf(
            "com.amazon", "de.zalando", "com.asos", "com.hm",
            "com.nike", "com.adidas", "com.ebay", "com.aliexpress",
            "com.wish", "com.shein", "com.aboutyou"
        )
        
        // Cooldown to prevent spam detection (ms)
        private const val DETECTION_COOLDOWN = 2000L
        
        // Track service state
        var isServiceEnabled = false
            private set
    }

    private val serviceScope = CoroutineScope(Dispatchers.Main + SupervisorJob())
    private var lastDetectionTime = 0L
    private var lastDetectedPackage = ""
    private var cachedCoupons = mutableMapOf<String, List<CouponData>>()
    
    // ============================================================
    // LIFECYCLE
    // ============================================================

    override fun onServiceConnected() {
        super.onServiceConnected()
        Log.d(TAG, "🚀 CouponAccessibilityService connected")
        
        // Configure the service
        serviceInfo = AccessibilityServiceInfo().apply {
            eventTypes = AccessibilityEvent.TYPE_VIEW_FOCUSED or
                        AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED or
                        AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
            
            feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
            flags = AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS or
                   AccessibilityServiceInfo.FLAG_RETRIEVE_INTERACTIVE_WINDOWS
            
            notificationTimeout = 100
        }
        
        isServiceEnabled = true
        Log.i(TAG, "✅ Service configured and ready")
    }

    override fun onDestroy() {
        super.onDestroy()
        serviceScope.cancel()
        isServiceEnabled = false
        Log.d(TAG, "🛑 CouponAccessibilityService destroyed")
    }

    override fun onInterrupt() {
        Log.w(TAG, "⚠️ Service interrupted")
    }

    // ============================================================
    // MAIN EVENT HANDLER
    // ============================================================

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        
        val packageName = event.packageName?.toString() ?: return
        val eventType = event.eventType
        
        // Debug log
        Log.v(TAG, "📥 Event: ${getEventTypeName(eventType)} from $packageName")
        
        // Apply cooldown to prevent excessive processing
        val currentTime = System.currentTimeMillis()
        if (currentTime - lastDetectionTime < DETECTION_COOLDOWN && 
            packageName == lastDetectedPackage) {
            return
        }
        
        // Check if this is a shopping app we should monitor
        if (!isMonitoredApp(packageName)) {
            Log.v(TAG, "⏭️ Skipping non-monitored app: $packageName")
            return
        }
        
        // Process the event
        when (eventType) {
            AccessibilityEvent.TYPE_VIEW_FOCUSED -> {
                handleViewFocused(event)
            }
            AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED,
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> {
                scanForCouponFields()
            }
        }
        
        lastDetectionTime = currentTime
        lastDetectedPackage = packageName
    }

    // ============================================================
    // VIEW SCANNING
    // ============================================================

    /**
     * Handle when a view receives focus - check if it's a coupon field
     */
    private fun handleViewFocused(event: AccessibilityEvent) {
        val source = event.source ?: return
        
        Log.d(TAG, "🔍 View focused: ${source.viewIdResourceName ?: "unknown"}")
        
        if (isCouponInputField(source)) {
            Log.i(TAG, "🎯 Coupon field detected on focus!")
            onCouponFieldDetected(source, event.packageName?.toString() ?: "")
        }
        
        source.recycle()
    }

    /**
     * Scan the entire view hierarchy for coupon input fields
     */
    private fun scanForCouponFields() {
        val rootNode = rootInActiveWindow ?: return
        val packageName = rootNode.packageName?.toString() ?: return
        
        Log.d(TAG, "🔎 Scanning view hierarchy for coupon fields...")
        
        try {
            val couponFields = findCouponFields(rootNode)
            
            if (couponFields.isNotEmpty()) {
                Log.i(TAG, "✅ Found ${couponFields.size} coupon field(s)")
                couponFields.forEach { field ->
                    onCouponFieldDetected(field, packageName)
                }
            } else {
                Log.v(TAG, "❌ No coupon fields found in current view")
            }
        } finally {
            rootNode.recycle()
        }
    }

    /**
     * Recursively search view hierarchy for coupon input fields
     */
    private fun findCouponFields(
        node: AccessibilityNodeInfo,
        found: MutableList<AccessibilityNodeInfo> = mutableListOf()
    ): List<AccessibilityNodeInfo> {
        
        // Check if this node is a coupon field
        if (isCouponInputField(node)) {
            found.add(AccessibilityNodeInfo.obtain(node))
            Log.d(TAG, "   📍 Found: ${node.viewIdResourceName ?: node.text ?: "unnamed"}")
        }
        
        // Recurse through children
        for (i in 0 until node.childCount) {
            val child = node.getChild(i)
            if (child != null) {
                findCouponFields(child, found)
                child.recycle()
            }
        }
        
        return found
    }

    /**
     * Check if a node is a coupon/promo code input field
     */
    private fun isCouponInputField(node: AccessibilityNodeInfo): Boolean {
        // Must be editable
        if (!node.isEditable) return false
        
        // Check view ID
        val viewId = node.viewIdResourceName?.lowercase() ?: ""
        if (COUPON_KEYWORDS.any { viewId.contains(it) }) {
            Log.d(TAG, "   🏷️ Matched by viewId: $viewId")
            return true
        }
        
        // Check text/hint
        val text = node.text?.toString()?.lowercase() ?: ""
        val hint = node.hintText?.toString()?.lowercase() ?: ""
        val contentDesc = node.contentDescription?.toString()?.lowercase() ?: ""
        
        if (COUPON_KEYWORDS.any { 
            text.contains(it) || hint.contains(it) || contentDesc.contains(it) 
        }) {
            Log.d(TAG, "   🏷️ Matched by text/hint: text='$text' hint='$hint'")
            return true
        }
        
        return false
    }

    /**
     * Check if app should be monitored (shopping apps)
     */
    private fun isMonitoredApp(packageName: String): Boolean {
        // Check exact match
        if (MONITORED_PACKAGES.any { packageName.startsWith(it) }) {
            return true
        }
        
        // Check for common shopping keywords in package name
        val shoppingKeywords = listOf("shop", "store", "cart", "buy", "retail", "fashion")
        return shoppingKeywords.any { packageName.lowercase().contains(it) }
    }

    // ============================================================
    // COUPON INJECTION
    // ============================================================

    /**
     * Called when a coupon field is detected
     */
    private fun onCouponFieldDetected(node: AccessibilityNodeInfo, packageName: String) {
        Log.i(TAG, "🎫 Coupon field detected in $packageName")
        
        // Fetch coupons for this app
        serviceScope.launch {
            try {
                val domain = extractDomainFromPackage(packageName)
                val coupons = fetchCouponsForDomain(domain)
                
                if (coupons.isNotEmpty()) {
                    val bestCoupon = coupons.first() // Already sorted by quality
                    Log.i(TAG, "💰 Best coupon: ${bestCoupon.code} (${bestCoupon.discountValue}% off)")
                    
                    // ✅ NOUVEAU : Récupérer lien d'affiliation
                    val affiliateUrl = fetchAffiliateLink(domain, bestCoupon.id)
                    
                    // Show notification to user
                    showCouponAvailableNotification(bestCoupon, affiliateUrl, domain)
                    
                    // Auto-inject if setting is enabled
                    if (shouldAutoInject()) {
                        injectCouponCode(node, bestCoupon.code, affiliateUrl, domain)
                    }
                } else {
                    Log.d(TAG, "😕 No coupons available for $domain")
                }
            } catch (e: Exception) {
                Log.e(TAG, "❌ Error fetching coupons: ${e.message}", e)
            }
        }
    }

    /**
     * Inject coupon code into the input field
     */
    private fun injectCouponCode(node: AccessibilityNodeInfo, code: String, affiliateUrl: String?, domain: String): Boolean {
        Log.d(TAG, "💉 Attempting to inject code: $code")
        
        // Method 1: ACTION_SET_TEXT (preferred)
        val arguments = Bundle().apply {
            putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, code)
        }
        
        if (node.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, arguments)) {
            Log.i(TAG, "✅ Code injected successfully via ACTION_SET_TEXT")
            showToast("ThriftShop: Code '$code' applied!")
            
            // ✅ NOUVEAU : Afficher notification avec lien d'affiliation
            if (affiliateUrl != null) {
                showAffiliateNotification(code, affiliateUrl, domain)
            }
            return true
        }
        
        // Method 2: ACTION_PASTE (fallback)
        Log.d(TAG, "⚠️ ACTION_SET_TEXT failed, trying clipboard paste...")
        
        val clipboard = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        clipboard.setPrimaryClip(ClipData.newPlainText("coupon", code))
        
        // Focus and paste
        if (node.performAction(AccessibilityNodeInfo.ACTION_FOCUS)) {
            if (node.performAction(AccessibilityNodeInfo.ACTION_PASTE)) {
                Log.i(TAG, "✅ Code injected successfully via ACTION_PASTE")
                showToast("ThriftShop: Code '$code' applied!")
                
                // ✅ NOUVEAU : Afficher notification avec lien d'affiliation
                if (affiliateUrl != null) {
                    showAffiliateNotification(code, affiliateUrl, domain)
                }
                
                // ✅ Start monitoring for purchase completion
                serviceScope.launch {
                    monitorPurchaseCompletion(domain, bestCoupon.id)
                }
                
                return true
            }
        }
        
        Log.e(TAG, "❌ Failed to inject code")
        return false
    }

    // ============================================================
    // API COMMUNICATION
    // ============================================================

    /**
     * Fetch coupons from ThriftShop API
     */
    private suspend fun fetchCouponsForDomain(domain: String): List<CouponData> {
        // Check cache first
        cachedCoupons[domain]?.let { 
            Log.d(TAG, "📦 Using cached coupons for $domain")
            return it 
        }
        
        return withContext(Dispatchers.IO) {
            try {
                val url = URL("$API_BASE_URL/api/codes/domain/$domain?limit=5")
                val connection = url.openConnection() as HttpURLConnection
                
                connection.apply {
                    requestMethod = "GET"
                    setRequestProperty("Accept", "application/json")
                    setRequestProperty("User-Agent", "ThriftShop-Android/1.0")
                    connectTimeout = 5000
                    readTimeout = 5000
                }
                
                if (connection.responseCode == 200) {
                    val response = connection.inputStream.bufferedReader().readText()
                    val coupons = parseCouponsResponse(response)
                    
                    // Cache for 5 minutes
                    cachedCoupons[domain] = coupons
                    
                    Log.d(TAG, "📡 Fetched ${coupons.size} coupons from API")
                    coupons
                } else {
                    Log.w(TAG, "⚠️ API returned ${connection.responseCode}")
                    emptyList()
                }
            } catch (e: Exception) {
                Log.e(TAG, "❌ API error: ${e.message}")
                emptyList()
            }
        }
    }

    /**
     * Parse JSON response into CouponData objects
     */
    private fun parseCouponsResponse(json: String): List<CouponData> {
        return try {
            val jsonArray = JSONArray(json)
            (0 until jsonArray.length()).map { i ->
                val obj = jsonArray.getJSONObject(i)
                CouponData(
                    id = obj.optString("id", ""),
                    code = obj.getString("code"),
                    description = obj.optString("description", ""),
                    discountType = obj.optString("discountType", "PERCENTAGE"),
                    discountValue = obj.optDouble("discountValue", 0.0),
                    successRate = obj.optDouble("successRate", 0.0)
                )
            }.sortedByDescending { it.successRate }
        } catch (e: Exception) {
            Log.e(TAG, "❌ JSON parse error: ${e.message}")
            emptyList()
        }
    }

    // ============================================================
    // HELPERS
    // ============================================================

    private fun extractDomainFromPackage(packageName: String): String {
        // Convert "com.zalando.android" -> "zalando.com"
        val parts = packageName.split(".")
        return when {
            parts.size >= 2 && parts[0] in listOf("com", "de", "fr", "es", "it") -> {
                "${parts[1]}.${parts[0]}"
            }
            parts.size >= 2 -> parts[1] + ".com"
            else -> packageName
        }
    }

    private fun shouldAutoInject(): Boolean {
        // TODO: Read from SharedPreferences
        return false // Default to manual confirmation
    }

    /**
     * Fetch affiliate link for a coupon
     */
    private suspend fun fetchAffiliateLink(domain: String, codeId: String?): String? {
        if (codeId.isNullOrEmpty()) return null
        
        return withContext(Dispatchers.IO) {
            try {
                val url = URL("$API_BASE_URL/api/affiliate/auto-apply/$domain?codeId=$codeId")
                val connection = url.openConnection() as HttpURLConnection
                connection.requestMethod = "GET"
                connection.setRequestProperty("Content-Type", "application/json")
                connection.connectTimeout = 5000
                connection.readTimeout = 5000
                
                val responseCode = connection.responseCode
                if (responseCode == HttpURLConnection.HTTP_OK) {
                    val response = connection.inputStream.bufferedReader().use { it.readText() }
                    val json = JSONObject(response)
                    if (json.getBoolean("success")) {
                        val data = json.getJSONObject("data")
                        return@withContext data.optString("trackingUrl", null)
                    }
                }
                null
            } catch (e: Exception) {
                Log.e(TAG, "❌ Error fetching affiliate link: ${e.message}")
                null
            }
        }
    }

    /**
     * Show notification when coupon is available (before auto-apply)
     */
    private fun showCouponAvailableNotification(coupon: CouponData, affiliateUrl: String?, domain: String) {
        Log.i(TAG, "📢 Coupon available: ${coupon.code} - ${coupon.description}")
        
        // Create notification channel if needed
        createNotificationChannel()
        
        // Build notification with deep link to affiliate URL
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        
        val intent = if (affiliateUrl != null) {
            Intent(Intent.ACTION_VIEW, Uri.parse(affiliateUrl))
        } else {
            Intent(Intent.ACTION_VIEW, Uri.parse("https://$domain"))
        }
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        
        val notification = NotificationCompat.Builder(this, "thriftshop_coupons")
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle("💚 Code promo disponible: ${coupon.code}")
            .setContentText("${coupon.description} - Cliquez pour finaliser via ThriftShop")
            .setStyle(NotificationCompat.BigTextStyle()
                .bigText("Soutenez ThriftShop en passant par notre lien affilié, aucun changement pour vous"))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .build()
        
        notificationManager.notify(coupon.code.hashCode(), notification)
    }

    /**
     * Show notification after code is auto-applied (with affiliate link)
     */
    private fun showAffiliateNotification(code: String, affiliateUrl: String, domain: String) {
        createNotificationChannel()
        
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(affiliateUrl))
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        
        val notification = NotificationCompat.Builder(this, "thriftshop_coupons")
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle("✅ Code appliqué: $code")
            .setContentText("Soutenez ThriftShop - Finaliser via notre lien")
            .setStyle(NotificationCompat.BigTextStyle()
                .bigText("Soutenez ThriftShop en passant par notre lien affilié, aucun changement pour vous"))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .build()
        
        notificationManager.notify(code.hashCode() + 1000, notification)
    }
    
    /**
     * Monitor for purchase completion and report conversion
     */
    private suspend fun monitorPurchaseCompletion(domain: String, codeId: String?) {
        delay(5000) // Wait 5 seconds after code application
        
        // Check for affiliate cookie
        val cookieCheck = ConversionTracker.checkAffiliateCookie(domain)
        
        // Report conversion
        ConversionTracker.reportConversion(
            context = this,
            domain = domain,
            codeId = codeId,
            orderValue = null,
            savings = null,
            hadAffiliateCookie = cookieCheck.hasCookie,
            affiliateNetworkId = cookieCheck.networkId,
            cookieDetectedAt = if (cookieCheck.hasCookie) Date() else null
        )
        
        Log.i(TAG, "📊 Conversion monitoring started for $domain")
    }

    /**
     * Create notification channel for Android O+
     */
    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                "thriftshop_coupons",
                "ThriftShop Codes",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notifications pour les codes promo ThriftShop"
            }
            
            val notificationManager = getSystemService(NotificationManager::class.java)
            notificationManager.createNotificationChannel(channel)
        }
    }

    private fun showToast(message: String) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
    }

    private fun getEventTypeName(eventType: Int): String {
        return when (eventType) {
            AccessibilityEvent.TYPE_VIEW_FOCUSED -> "VIEW_FOCUSED"
            AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED -> "WINDOW_CONTENT_CHANGED"
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> "WINDOW_STATE_CHANGED"
            else -> "TYPE_$eventType"
        }
    }

    // ============================================================
    // DATA CLASS
    // ============================================================

    data class CouponData(
        val id: String = "",
        val code: String,
        val description: String,
        val discountType: String,
        val discountValue: Double,
        val successRate: Double
    )
}





