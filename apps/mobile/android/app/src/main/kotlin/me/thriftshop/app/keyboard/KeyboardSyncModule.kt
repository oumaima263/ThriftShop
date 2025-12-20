package me.thriftshop.app.keyboard

import android.content.Context
import android.content.SharedPreferences
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.ReadableMap
import org.json.JSONArray
import org.json.JSONObject
import android.util.Log

/**
 * React Native Bridge for syncing codes to the Android Keyboard
 * 
 * Usage in React Native:
 * ```
 * import { NativeModules } from 'react-native';
 * const { KeyboardSync } = NativeModules;
 * 
 * // Sync codes to keyboard
 * await KeyboardSync.syncCodes([
 *   { code: 'SAVE20', discount: '20%', merchant: 'zalando.com', successRate: 95 }
 * ]);
 * 
 * // Get keyboard usage history
 * const history = await KeyboardSync.getUsageHistory();
 * ```
 */
class KeyboardSyncModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val TAG = "KeyboardSync"
        private const val PREFS_NAME = "thriftshop_keyboard"
        private const val KEY_CACHED_CODES = "cached_codes"
        private const val KEY_USAGE_HISTORY = "usage_history"
    }

    private val prefs: SharedPreferences = reactContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    override fun getName(): String = "KeyboardSync"

    /**
     * Sync promo codes to the keyboard
     * Call this after fetching codes from the API
     */
    @ReactMethod
    fun syncCodes(codes: ReadableArray, promise: Promise) {
        try {
            val jsonArray = JSONArray()

            for (i in 0 until codes.size()) {
                val codeMap = codes.getMap(i)
                if (codeMap != null) {
                    val obj = JSONObject().apply {
                        put("code", codeMap.getString("code") ?: "")
                        put("discount", codeMap.getString("discount") ?: "")
                        put("merchant", codeMap.getString("merchant") ?: "")
                        put("successRate", codeMap.getInt("successRate"))
                    }
                    jsonArray.put(obj)
                }
            }

            prefs.edit().putString(KEY_CACHED_CODES, jsonArray.toString()).apply()
            
            Log.d(TAG, "Synced ${codes.size()} codes to keyboard")
            promise.resolve(codes.size())
        } catch (e: Exception) {
            Log.e(TAG, "Error syncing codes", e)
            promise.reject("SYNC_ERROR", e.message)
        }
    }

    /**
     * Get the codes currently cached in the keyboard
     */
    @ReactMethod
    fun getCachedCodes(promise: Promise) {
        try {
            val codesJson = prefs.getString(KEY_CACHED_CODES, "[]") ?: "[]"
            promise.resolve(codesJson)
        } catch (e: Exception) {
            promise.reject("GET_ERROR", e.message)
        }
    }

    /**
     * Get keyboard usage history (codes that were inserted)
     */
    @ReactMethod
    fun getUsageHistory(promise: Promise) {
        try {
            val historyJson = prefs.getString(KEY_USAGE_HISTORY, "[]") ?: "[]"
            promise.resolve(historyJson)
        } catch (e: Exception) {
            promise.reject("GET_ERROR", e.message)
        }
    }

    /**
     * Clear usage history
     */
    @ReactMethod
    fun clearUsageHistory(promise: Promise) {
        try {
            prefs.edit().putString(KEY_USAGE_HISTORY, "[]").apply()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("CLEAR_ERROR", e.message)
        }
    }

    /**
     * Check if keyboard is enabled in system settings
     */
    @ReactMethod
    fun isKeyboardEnabled(promise: Promise) {
        try {
            val enabledMethods = android.provider.Settings.Secure.getString(
                reactApplicationContext.contentResolver,
                android.provider.Settings.Secure.ENABLED_INPUT_METHODS
            ) ?: ""

            val isEnabled = enabledMethods.contains("me.thriftshop.app")
            promise.resolve(isEnabled)
        } catch (e: Exception) {
            promise.reject("CHECK_ERROR", e.message)
        }
    }

    /**
     * Open keyboard settings to enable our keyboard
     */
    @ReactMethod
    fun openKeyboardSettings(promise: Promise) {
        try {
            val intent = android.content.Intent(android.provider.Settings.ACTION_INPUT_METHOD_SETTINGS)
            intent.flags = android.content.Intent.FLAG_ACTIVITY_NEW_TASK
            reactApplicationContext.startActivity(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SETTINGS_ERROR", e.message)
        }
    }
}























