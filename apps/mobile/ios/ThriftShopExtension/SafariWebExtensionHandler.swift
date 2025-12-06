/**
 * SafariWebExtensionHandler
 *
 * Bridge between Safari Web Extension (JavaScript) and native iOS app (Swift).
 *
 * This handler receives messages from background.js via browser.runtime.sendNativeMessage()
 * and can:
 * - Fetch coupons from the native app's database
 * - Report usage statistics
 * - Access user preferences
 * - Communicate with the main app
 *
 * Flow:
 * 1. Content script detects coupon field
 * 2. Content script sends message to background.js
 * 3. background.js calls browser.runtime.sendNativeMessage()
 * 4. This handler receives the message
 * 5. This handler fetches data and responds
 * 6. background.js sends response back to content script
 */

import SafariServices
import os.log

class SafariWebExtensionHandler: NSObject, NSExtensionRequestHandling {

    // MARK: - Properties

    /// Logger for debugging
    private let logger = Logger(subsystem: "me.thriftshop.app.extension", category: "SafariHandler")

    /// API base URL
    private let apiBaseURL = "https://api.thriftshop.me"

    /// Shared UserDefaults for app group
    private var sharedDefaults: UserDefaults? {
        return UserDefaults(suiteName: "group.me.thriftshop.app")
    }

    // MARK: - NSExtensionRequestHandling

    func beginRequest(with context: NSExtensionContext) {
        // Get the message from the extension
        guard let item = context.inputItems.first as? NSExtensionItem,
              let message = item.userInfo?[SFExtensionMessageKey] as? [String: Any],
              let action = message["action"] as? String else {
            logger.error("❌ Invalid message format")
            context.completeRequest(returningItems: nil, completionHandler: nil)
            return
        }

        logger.info("📨 Received action: \(action)")

        // Handle different actions
        switch action {
        case "GET_COUPONS":
            handleGetCoupons(message: message, context: context)

        case "REPORT_RESULT":
            handleReportResult(message: message, context: context)

        case "GET_SETTINGS":
            handleGetSettings(context: context)

        case "PING":
            // Simple health check
            respond(with: ["status": "ok", "version": "1.0.0"], context: context)

        default:
            logger.warning("⚠️ Unknown action: \(action)")
            respond(with: ["error": "Unknown action"], context: context)
        }
    }

    // MARK: - Action Handlers

    /// Fetch coupons for a domain
    private func handleGetCoupons(message: [String: Any], context: NSExtensionContext) {
        guard let domain = message["domain"] as? String else {
            respond(with: ["error": "Missing domain"], context: context)
            return
        }

        logger.info("🔍 Fetching coupons for: \(domain)")

        // Try to get from cache first
        if let cachedCoupons = getCachedCoupons(for: domain) {
            logger.info("📦 Returning \(cachedCoupons.count) cached coupons")
            respond(with: ["coupons": cachedCoupons], context: context)
            return
        }

        // Fetch from API
        fetchCouponsFromAPI(domain: domain) { [weak self] coupons in
            guard let self = self else { return }

            if let coupons = coupons {
                self.logger.info("✅ Fetched \(coupons.count) coupons from API")
                self.cacheCoupons(coupons, for: domain)
                self.respond(with: ["coupons": coupons], context: context)
            } else {
                self.logger.warning("⚠️ No coupons found, returning mock data")
                let mockCoupons = self.getMockCoupons()
                self.respond(with: ["coupons": mockCoupons], context: context)
            }
        }
    }

    /// Report coupon usage result
    private func handleReportResult(message: [String: Any], context: NSExtensionContext) {
        guard let code = message["code"] as? String,
              let success = message["success"] as? Bool else {
            respond(with: ["error": "Missing required fields"], context: context)
            return
        }

        let domain = message["domain"] as? String ?? "unknown"
        let savings = message["savings"] as? Double

        logger.info("📊 Reporting: \(code) - \(success ? "SUCCESS" : "FAILED")")

        // Save to local stats
        incrementUsageStats(success: success, savings: savings)

        // Report to API (fire and forget)
        reportToAPI(code: code, domain: domain, success: success, savings: savings)

        respond(with: ["reported": true], context: context)
    }

    /// Get user settings
    private func handleGetSettings(context: NSExtensionContext) {
        let settings: [String: Any] = [
            "autoFillEnabled": sharedDefaults?.bool(forKey: "autoFillEnabled") ?? true,
            "showNotifications": sharedDefaults?.bool(forKey: "showNotifications") ?? true,
            "language": sharedDefaults?.string(forKey: "language") ?? "fr"
        ]

        respond(with: settings, context: context)
    }

    // MARK: - API Communication

    /// Fetch coupons from ThriftShop API
    private func fetchCouponsFromAPI(domain: String, completion: @escaping ([[String: Any]]?) -> Void) {
        guard let url = URL(string: "\(apiBaseURL)/api/codes/domain/\(domain)?limit=10") else {
            completion(nil)
            return
        }

        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.setValue("ThriftShop-iOS-Extension/1.0", forHTTPHeaderField: "User-Agent")
        request.timeoutInterval = 5.0

        URLSession.shared.dataTask(with: request) { data, response, error in
            if let error = error {
                self.logger.error("❌ API error: \(error.localizedDescription)")
                completion(nil)
                return
            }

            guard let data = data,
                  let json = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] else {
                completion(nil)
                return
            }

            // Transform to expected format
            let coupons = json.map { coupon -> [String: Any] in
                return [
                    "code": coupon["code"] as? String ?? "",
                    "description": coupon["description"] as? String ?? "",
                    "discountType": coupon["discountType"] as? String ?? "PERCENTAGE",
                    "discountValue": coupon["discountValue"] as? Double ?? 0,
                    "successRate": coupon["successRate"] as? Double ?? 0.9
                ]
            }

            completion(coupons)
        }.resume()
    }

    /// Report result to API
    private func reportToAPI(code: String, domain: String, success: Bool, savings: Double?) {
        guard let url = URL(string: "\(apiBaseURL)/api/feedback") else { return }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        let body: [String: Any] = [
            "code": code,
            "domain": domain,
            "success": success,
            "savings": savings ?? 0,
            "platform": "IOS_SAFARI_EXTENSION"
        ]

        request.httpBody = try? JSONSerialization.data(withJSONObject: body)

        URLSession.shared.dataTask(with: request) { _, _, _ in
            // Fire and forget
        }.resume()
    }

    // MARK: - Caching

    /// Get cached coupons for domain
    private func getCachedCoupons(for domain: String) -> [[String: Any]]? {
        guard let data = sharedDefaults?.data(forKey: "cache_\(domain)"),
              let cache = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let timestamp = cache["timestamp"] as? Double,
              let coupons = cache["coupons"] as? [[String: Any]] else {
            return nil
        }

        // Cache valid for 5 minutes
        if Date().timeIntervalSince1970 - timestamp < 300 {
            return coupons
        }

        return nil
    }

    /// Cache coupons for domain
    private func cacheCoupons(_ coupons: [[String: Any]], for domain: String) {
        let cache: [String: Any] = [
            "timestamp": Date().timeIntervalSince1970,
            "coupons": coupons
        ]

        if let data = try? JSONSerialization.data(withJSONObject: cache) {
            sharedDefaults?.set(data, forKey: "cache_\(domain)")
        }
    }

    // MARK: - Statistics

    /// Increment usage statistics
    private func incrementUsageStats(success: Bool, savings: Double?) {
        let totalUsed = (sharedDefaults?.integer(forKey: "stats_totalUsed") ?? 0) + 1
        sharedDefaults?.set(totalUsed, forKey: "stats_totalUsed")

        if success {
            let successCount = (sharedDefaults?.integer(forKey: "stats_successCount") ?? 0) + 1
            sharedDefaults?.set(successCount, forKey: "stats_successCount")

            if let savings = savings {
                let totalSavings = (sharedDefaults?.double(forKey: "stats_totalSavings") ?? 0) + savings
                sharedDefaults?.set(totalSavings, forKey: "stats_totalSavings")
            }
        }
    }

    // MARK: - Mock Data

    /// Get mock coupons for testing
    private func getMockCoupons() -> [[String: Any]] {
        return [
            [
                "code": "MACKLEMORE20",
                "description": "Code de test - 20% de réduction",
                "discountType": "PERCENTAGE",
                "discountValue": 20,
                "successRate": 0.95
            ],
            [
                "code": "THRIFT10",
                "description": "Code de test - 10€ de réduction",
                "discountType": "FIXED_AMOUNT",
                "discountValue": 10,
                "successRate": 0.88
            ],
            [
                "code": "FREESHIP",
                "description": "Livraison gratuite",
                "discountType": "FREE_SHIPPING",
                "discountValue": 0,
                "successRate": 0.92
            ]
        ]
    }

    // MARK: - Response Helper

    /// Send response back to extension
    private func respond(with data: [String: Any], context: NSExtensionContext) {
        let response = NSExtensionItem()
        response.userInfo = [SFExtensionMessageKey: data]

        context.completeRequest(returningItems: [response], completionHandler: nil)
    }
}


