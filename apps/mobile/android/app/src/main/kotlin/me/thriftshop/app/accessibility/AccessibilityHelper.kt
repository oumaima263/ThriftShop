package me.thriftshop.app.accessibility

import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.view.accessibility.AccessibilityManager

/**
 * Helper class to manage Accessibility Service state
 * 
 * Used by React Native to:
 * - Check if accessibility is enabled
 * - Open accessibility settings
 * - Get service status
 */
object AccessibilityHelper {

    private const val SERVICE_ID = "me.thriftshop.app/.accessibility.CouponAccessibilityService"

    /**
     * Check if our accessibility service is enabled
     */
    fun isAccessibilityServiceEnabled(context: Context): Boolean {
        val am = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager
        
        val enabledServices = am.getEnabledAccessibilityServiceList(
            AccessibilityServiceInfo.FEEDBACK_ALL_MASK
        )
        
        return enabledServices.any { 
            it.id == SERVICE_ID || 
            it.resolveInfo.serviceInfo.packageName == context.packageName
        }
    }

    /**
     * Open accessibility settings to enable the service
     */
    fun openAccessibilitySettings(context: Context) {
        val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        context.startActivity(intent)
    }

    /**
     * Check if accessibility service is running
     */
    fun isServiceRunning(): Boolean {
        return CouponAccessibilityService.isServiceEnabled
    }

    /**
     * Get detailed service status for debugging
     */
    fun getServiceStatus(context: Context): ServiceStatus {
        val isEnabled = isAccessibilityServiceEnabled(context)
        val isRunning = isServiceRunning()
        
        return ServiceStatus(
            isEnabled = isEnabled,
            isRunning = isRunning,
            statusMessage = when {
                isEnabled && isRunning -> "Active and running"
                isEnabled && !isRunning -> "Enabled but not running (restart app)"
                !isEnabled -> "Not enabled in Accessibility Settings"
                else -> "Unknown status"
            }
        )
    }

    data class ServiceStatus(
        val isEnabled: Boolean,
        val isRunning: Boolean,
        val statusMessage: String
    )
}
























