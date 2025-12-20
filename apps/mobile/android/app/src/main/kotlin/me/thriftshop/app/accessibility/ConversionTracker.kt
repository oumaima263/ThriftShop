package me.thriftshop.app.accessibility

import android.content.Context
import android.util.Log
import kotlinx.coroutines.*
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.*

/**
 * Conversion Tracking for Android
 * Detects when user completes a purchase and reports conversion
 */

object ConversionTracker {
    private const val TAG = "ThriftShopConversion"
    private const val API_BASE_URL = "https://api.thriftshop.me"
    
    /**
     * Check if affiliate cookie should be present for a domain
     */
    suspend fun checkAffiliateCookie(domain: String): CookieCheckResult {
        return withContext(Dispatchers.IO) {
            try {
                val url = URL("$API_BASE_URL/api/conversion/check-cookie?domain=${domain}&platform=MOBILE_APP")
                val connection = url.openConnection() as HttpURLConnection
                connection.requestMethod = "GET"
                connection.setRequestProperty("Accept", "application/json")
                connection.setRequestProperty("User-Agent", "ThriftShop-Android/1.0")
                connection.connectTimeout = 5000
                connection.readTimeout = 5000
                
                if (connection.responseCode == HttpURLConnection.HTTP_OK) {
                    val response = connection.inputStream.bufferedReader().use { it.readText() }
                    val json = JSONObject(response)
                    
                    if (json.getBoolean("success")) {
                        val data = json.getJSONObject("data")
                        val hasProgram = data.getBoolean("hasAffiliateProgram")
                        
                        if (!hasProgram) {
                            return@withContext CookieCheckResult(
                                hasAffiliateProgram = false,
                                hasCookie = false
                            )
                        }
                        
                        // Note: Actual cookie detection must be done via WebView or browser
                        // For now, we assume cookie is not present if we can't detect it
                        return@withContext CookieCheckResult(
                            hasAffiliateProgram = true,
                            hasCookie = false, // Will be updated when we can detect cookies
                            networkId = data.optString("networkId"),
                            networkName = data.optString("networkName")
                        )
                    }
                }
                
                CookieCheckResult(hasAffiliateProgram = false, hasCookie = false)
            } catch (e: Exception) {
                Log.e(TAG, "❌ Error checking affiliate cookie: ${e.message}", e)
                CookieCheckResult(hasAffiliateProgram = false, hasCookie = false)
            }
        }
    }
    
    /**
     * Report conversion to API
     */
    suspend fun reportConversion(
        context: Context,
        domain: String,
        codeId: String?,
        orderValue: Double?,
        savings: Double?,
        hadAffiliateCookie: Boolean,
        affiliateNetworkId: String?,
        cookieDetectedAt: Date?
    ) {
        withContext(Dispatchers.IO) {
            try {
                // Get session ID from SharedPreferences
                val prefs = context.getSharedPreferences("thriftshop", Context.MODE_PRIVATE)
                val sessionId = prefs.getString("session_id", null) 
                    ?: "mobile_${System.currentTimeMillis()}_${UUID.randomUUID().toString().substring(0, 8)}".also {
                        prefs.edit().putString("session_id", it).apply()
                    }
                
                val userId = prefs.getString("user_id", null)
                
                val payload = JSONObject().apply {
                    put("domain", domain)
                    put("platform", "MOBILE_APP")
                    put("detectionMethod", "MOBILE_ACCESSIBILITY")
                    put("hadAffiliateCookie", hadAffiliateCookie)
                    put("sessionId", sessionId)
                    if (codeId != null) put("codeId", codeId)
                    if (orderValue != null) put("orderValue", orderValue)
                    if (savings != null) put("savings", savings)
                    if (affiliateNetworkId != null) put("affiliateNetworkId", affiliateNetworkId)
                    if (cookieDetectedAt != null) {
                        val sdf = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
                        sdf.timeZone = TimeZone.getTimeZone("UTC")
                        put("cookieDetectedAt", sdf.format(cookieDetectedAt))
                    }
                    if (userId != null) put("userId", userId)
                }
                
                val url = URL("$API_BASE_URL/api/conversion/report")
                val connection = url.openConnection() as HttpURLConnection
                connection.requestMethod = "POST"
                connection.setRequestProperty("Content-Type", "application/json")
                connection.setRequestProperty("Accept", "application/json")
                connection.setRequestProperty("User-Agent", "ThriftShop-Android/1.0")
                connection.doOutput = true
                connection.connectTimeout = 5000
                connection.readTimeout = 5000
                
                if (userId != null) {
                    connection.setRequestProperty("x-user-id", userId)
                }
                
                connection.outputStream.use { it.write(payload.toString().toByteArray()) }
                
                val responseCode = connection.responseCode
                if (responseCode == HttpURLConnection.HTTP_OK) {
                    Log.i(TAG, "✅ Conversion reported successfully")
                } else {
                    val error = connection.errorStream?.bufferedReader()?.use { it.readText() }
                    Log.e(TAG, "❌ Failed to report conversion: $responseCode - $error")
                }
            } catch (e: Exception) {
                Log.e(TAG, "❌ Error reporting conversion: ${e.message}", e)
            }
        }
    }
}

data class CookieCheckResult(
    val hasAffiliateProgram: Boolean,
    val hasCookie: Boolean,
    val networkId: String? = null,
    val networkName: String? = null
)




















