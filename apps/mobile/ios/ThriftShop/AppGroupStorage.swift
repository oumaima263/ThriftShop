//
//  AppGroupStorage.swift
//  ThriftShop
//
//  Native module for accessing App Group shared storage
//  Used to sync codes between main app and keyboard extension
//

import Foundation

@objc(AppGroupStorage)
class AppGroupStorage: NSObject {
    
    // MARK: - Set Item
    
    @objc(setItem:value:appGroup:resolver:rejecter:)
    func setItem(
        _ key: String,
        value: String,
        appGroup: String,
        resolver resolve: @escaping RCTPromiseResolveBlock,
        rejecter reject: @escaping RCTPromiseRejectBlock
    ) {
        guard let defaults = UserDefaults(suiteName: appGroup) else {
            reject("ERROR", "Failed to access App Group: \(appGroup)", nil)
            return
        }
        
        defaults.set(value, forKey: key)
        defaults.synchronize()
        resolve(true)
    }
    
    // MARK: - Get Item
    
    @objc(getItem:appGroup:resolver:rejecter:)
    func getItem(
        _ key: String,
        appGroup: String,
        resolver resolve: @escaping RCTPromiseResolveBlock,
        rejecter reject: @escaping RCTPromiseRejectBlock
    ) {
        guard let defaults = UserDefaults(suiteName: appGroup) else {
            reject("ERROR", "Failed to access App Group: \(appGroup)", nil)
            return
        }
        
        let value = defaults.string(forKey: key)
        resolve(value)
    }
    
    // MARK: - Remove Item
    
    @objc(removeItem:appGroup:resolver:rejecter:)
    func removeItem(
        _ key: String,
        appGroup: String,
        resolver resolve: @escaping RCTPromiseResolveBlock,
        rejecter reject: @escaping RCTPromiseRejectBlock
    ) {
        guard let defaults = UserDefaults(suiteName: appGroup) else {
            reject("ERROR", "Failed to access App Group: \(appGroup)", nil)
            return
        }
        
        defaults.removeObject(forKey: key)
        defaults.synchronize()
        resolve(true)
    }
    
    // MARK: - Module Setup
    
    @objc static func requiresMainQueueSetup() -> Bool {
        return false
    }
}























