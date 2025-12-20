package me.thriftshop.app.bridge

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

/**
 * React Native Package for Accessibility Bridge
 * 
 * Register this in your MainApplication.java/kt:
 * 
 * override fun getPackages(): List<ReactPackage> {
 *     return listOf(
 *         MainReactPackage(),
 *         AccessibilityPackage()
 *     )
 * }
 */
class AccessibilityPackage : ReactPackage {
    
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(AccessibilityBridgeModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
























