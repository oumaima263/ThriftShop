package me.thriftshop.app.bridge

import android.content.Intent
import android.provider.Settings
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import me.thriftshop.app.accessibility.AccessibilityHelper
import me.thriftshop.app.accessibility.CouponAccessibilityService

/**
 * CouponAutoFiller Native Module
 * 
 * Bridge between React Native and native Android Accessibility Service.
 * Allows the JS layer to:
 * - Enable/disable the service
 * - Send coupon codes to auto-fill
 * - Check permission status
 * 
 * Usage in React Native:
 * ```javascript
 * import { NativeModules } from 'react-native';
 * const { CouponAutoFiller } = NativeModules;
 * 
 * await CouponAutoFiller.enableService();
 * await CouponAutoFiller.setActiveCoupon("SAVE20");
 * const isEnabled = await CouponAutoFiller.isServiceEnabled();
 * ```
 */
class CouponAutoFillerModule(private val reactContext: ReactApplicationContext) : 
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        const val NAME = "CouponAutoFiller"
        
        // Shared coupon data accessible by AccessibilityService
        @Volatile
        var activeCoupons: List<CouponData> = emptyList()
        
        @Volatile
        var selectedCouponIndex: Int = 0
    }

    override fun getName(): String = NAME

    // ================================================================
    // SERVICE CONTROL
    // ================================================================

    /**
     * Open system settings to enable accessibility service
     * Returns true if settings were opened successfully
     */
    @ReactMethod
    fun enableService(promise: Promise) {
        try {
            // Check if already enabled
            if (AccessibilityHelper.isAccessibilityServiceEnabled(reactContext)) {
                promise.resolve(true)
                return
            }
            
            // Open accessibility settings
            val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            reactContext.startActivity(intent)
            
            promise.resolve(false) // User needs to manually enable
        } catch (e: Exception) {
            promise.reject("ENABLE_ERROR", "Failed to open accessibility settings: ${e.message}", e)
        }
    }

    /**
     * Check if accessibility service is enabled
     */
    @ReactMethod
    fun isServiceEnabled(promise: Promise) {
        try {
            val isEnabled = AccessibilityHelper.isAccessibilityServiceEnabled(reactContext)
            promise.resolve(isEnabled)
        } catch (e: Exception) {
            promise.reject("CHECK_ERROR", "Failed to check service status: ${e.message}", e)
        }
    }

    /**
     * Check if service is actively running
     */
    @ReactMethod
    fun isServiceRunning(promise: Promise) {
        try {
            promise.resolve(CouponAccessibilityService.isServiceEnabled)
        } catch (e: Exception) {
            promise.reject("CHECK_ERROR", "Failed to check if service is running", e)
        }
    }

    /**
     * Get detailed service status
     */
    @ReactMethod
    fun getServiceStatus(promise: Promise) {
        try {
            val status = AccessibilityHelper.getServiceStatus(reactContext)
            val result = Arguments.createMap().apply {
                putBoolean("isEnabled", status.isEnabled)
                putBoolean("isRunning", status.isRunning)
                putString("message", status.statusMessage)
            }
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("STATUS_ERROR", "Failed to get service status", e)
        }
    }

    // ================================================================
    // COUPON MANAGEMENT
    // ================================================================

    /**
     * Set a single active coupon code
     */
    @ReactMethod
    fun setActiveCoupon(code: String, promise: Promise) {
        try {
            activeCoupons = listOf(CouponData(
                code = code,
                description = "",
                discountType = "UNKNOWN",
                discountValue = 0.0,
                successRate = 0.0
            ))
            selectedCouponIndex = 0
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SET_COUPON_ERROR", "Failed to set coupon: ${e.message}", e)
        }
    }

    /**
     * Set multiple coupons for user selection
     * @param coupons ReadableArray of coupon objects
     */
    @ReactMethod
    fun setAvailableCoupons(coupons: ReadableArray, promise: Promise) {
        try {
            val couponList = mutableListOf<CouponData>()
            
            for (i in 0 until coupons.size()) {
                val coupon = coupons.getMap(i)
                couponList.add(CouponData(
                    code = coupon?.getString("code") ?: "",
                    description = coupon?.getString("description") ?: "",
                    discountType = coupon?.getString("discountType") ?: "PERCENTAGE",
                    discountValue = coupon?.getDouble("discountValue") ?: 0.0,
                    successRate = coupon?.getDouble("successRate") ?: 0.0
                ))
            }
            
            activeCoupons = couponList
            selectedCouponIndex = 0
            
            promise.resolve(couponList.size)
        } catch (e: Exception) {
            promise.reject("SET_COUPONS_ERROR", "Failed to set coupons: ${e.message}", e)
        }
    }

    /**
     * Select which coupon to use (by index)
     */
    @ReactMethod
    fun selectCoupon(index: Int, promise: Promise) {
        try {
            if (index >= 0 && index < activeCoupons.size) {
                selectedCouponIndex = index
                promise.resolve(true)
            } else {
                promise.reject("INDEX_ERROR", "Invalid coupon index: $index")
            }
        } catch (e: Exception) {
            promise.reject("SELECT_ERROR", "Failed to select coupon: ${e.message}", e)
        }
    }

    /**
     * Get currently selected coupon
     */
    @ReactMethod
    fun getSelectedCoupon(promise: Promise) {
        try {
            if (activeCoupons.isEmpty()) {
                promise.resolve(null)
                return
            }
            
            val coupon = activeCoupons[selectedCouponIndex]
            val result = Arguments.createMap().apply {
                putString("code", coupon.code)
                putString("description", coupon.description)
                putString("discountType", coupon.discountType)
                putDouble("discountValue", coupon.discountValue)
                putDouble("successRate", coupon.successRate)
            }
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("GET_ERROR", "Failed to get selected coupon", e)
        }
    }

    /**
     * Get all available coupons
     */
    @ReactMethod
    fun getAvailableCoupons(promise: Promise) {
        try {
            val result = Arguments.createArray()
            
            activeCoupons.forEachIndexed { index, coupon ->
                val map = Arguments.createMap().apply {
                    putInt("index", index)
                    putString("code", coupon.code)
                    putString("description", coupon.description)
                    putString("discountType", coupon.discountType)
                    putDouble("discountValue", coupon.discountValue)
                    putDouble("successRate", coupon.successRate)
                    putBoolean("isSelected", index == selectedCouponIndex)
                }
                result.pushMap(map)
            }
            
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("GET_ERROR", "Failed to get coupons", e)
        }
    }

    /**
     * Clear all coupons
     */
    @ReactMethod
    fun clearCoupons(promise: Promise) {
        try {
            activeCoupons = emptyList()
            selectedCouponIndex = 0
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("CLEAR_ERROR", "Failed to clear coupons", e)
        }
    }

    // ================================================================
    // EVENTS
    // ================================================================

    /**
     * Send event to JavaScript
     */
    private fun sendEvent(eventName: String, params: WritableMap?) {
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }

    /**
     * Notify JS when a coupon is applied
     */
    fun notifyCouponApplied(code: String, success: Boolean) {
        val params = Arguments.createMap().apply {
            putString("code", code)
            putBoolean("success", success)
            putDouble("timestamp", System.currentTimeMillis().toDouble())
        }
        sendEvent("onCouponApplied", params)
    }

    /**
     * Notify JS when a coupon field is detected
     */
    fun notifyCouponFieldDetected(packageName: String) {
        val params = Arguments.createMap().apply {
            putString("packageName", packageName)
            putInt("availableCoupons", activeCoupons.size)
        }
        sendEvent("onCouponFieldDetected", params)
    }

    // ================================================================
    // DATA CLASS
    // ================================================================

    data class CouponData(
        val code: String,
        val description: String,
        val discountType: String,
        val discountValue: Double,
        val successRate: Double
    )
}
























