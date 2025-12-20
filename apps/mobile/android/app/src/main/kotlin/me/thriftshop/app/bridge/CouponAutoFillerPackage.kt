package me.thriftshop.app.bridge

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

/**
 * React Native Package for CouponAutoFiller
 * 
 * Add this to your MainApplication.java/kt:
 * 
 * override fun getPackages(): List<ReactPackage> {
 *     val packages = PackageList(this).packages.toMutableList()
 *     packages.add(CouponAutoFillerPackage())
 *     return packages
 * }
 */
class CouponAutoFillerPackage : ReactPackage {
    
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(CouponAutoFillerModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
























