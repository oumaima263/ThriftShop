package me.thriftshop.app.bridge

import com.facebook.react.bridge.*
import me.thriftshop.app.accessibility.AccessibilityHelper

/**
 * React Native Bridge Module for Accessibility Service
 * 
 * Exposes native accessibility functions to JavaScript/React Native
 * so the app can check status and prompt users to enable the service.
 */
class AccessibilityBridgeModule(reactContext: ReactApplicationContext) : 
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "ThriftShopAccessibility"

    /**
     * Check if accessibility service is enabled
     * 
     * Usage in JS:
     * const isEnabled = await NativeModules.ThriftShopAccessibility.isEnabled();
     */
    @ReactMethod
    fun isEnabled(promise: Promise) {
        try {
            val isEnabled = AccessibilityHelper.isAccessibilityServiceEnabled(reactApplicationContext)
            promise.resolve(isEnabled)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to check accessibility status", e)
        }
    }

    /**
     * Check if service is currently running
     */
    @ReactMethod
    fun isRunning(promise: Promise) {
        try {
            val isRunning = AccessibilityHelper.isServiceRunning()
            promise.resolve(isRunning)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to check service status", e)
        }
    }

    /**
     * Get detailed service status
     */
    @ReactMethod
    fun getStatus(promise: Promise) {
        try {
            val status = AccessibilityHelper.getServiceStatus(reactApplicationContext)
            val result = Arguments.createMap().apply {
                putBoolean("isEnabled", status.isEnabled)
                putBoolean("isRunning", status.isRunning)
                putString("statusMessage", status.statusMessage)
            }
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to get service status", e)
        }
    }

    /**
     * Open accessibility settings
     */
    @ReactMethod
    fun openSettings() {
        AccessibilityHelper.openAccessibilitySettings(reactApplicationContext)
    }

    /**
     * Request user to enable accessibility (shows dialog then opens settings)
     */
    @ReactMethod
    fun requestEnable(promise: Promise) {
        try {
            // Check if already enabled
            if (AccessibilityHelper.isAccessibilityServiceEnabled(reactApplicationContext)) {
                promise.resolve(true)
                return
            }
            
            // Open settings
            AccessibilityHelper.openAccessibilitySettings(reactApplicationContext)
            promise.resolve(false) // User needs to manually enable
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to open settings", e)
        }
    }
}
























