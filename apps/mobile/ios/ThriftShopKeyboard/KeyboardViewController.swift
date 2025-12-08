//
//  KeyboardViewController.swift
//  ThriftShopKeyboard
//
//  Custom iOS Keyboard Extension for ThriftShop
//  Detects promo code fields and suggests codes from our database
//

import UIKit

class KeyboardViewController: UIInputViewController {
    
    // MARK: - Properties
    
    private var suggestionsView: UIStackView!
    private var mainKeyboardView: UIView!
    private var isShowingSuggestions = false
    
    // Current detected merchant (based on app bundle ID or text context)
    private var currentMerchant: String?
    private var availableCodes: [PromoCode] = []
    
    // MARK: - Promo Code Model
    
    struct PromoCode {
        let code: String
        let discount: String
        let merchant: String
        let successRate: Int
    }
    
    // MARK: - Lifecycle
    
    override func viewDidLoad() {
        super.viewDidLoad()
        setupUI()
        loadCachedCodes()
    }
    
    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        detectContext()
    }
    
    override func textDidChange(_ textInput: UITextInput?) {
        super.textDidChange(textInput)
        
        // Check if user is typing in a promo code field
        if let text = textDocumentProxy.documentContextBeforeInput?.lowercased() {
            if isPromoCodeContext(text) {
                showCodeSuggestions()
            } else {
                hideSuggestions()
            }
        }
    }
    
    // MARK: - UI Setup
    
    private func setupUI() {
        // Create main container
        let containerView = UIView()
        containerView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(containerView)
        
        NSLayoutConstraint.activate([
            containerView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            containerView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            containerView.topAnchor.constraint(equalTo: view.topAnchor),
            containerView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
        
        // Suggestions bar
        suggestionsView = UIStackView()
        suggestionsView.axis = .horizontal
        suggestionsView.distribution = .fillEqually
        suggestionsView.spacing = 8
        suggestionsView.translatesAutoresizingMaskIntoConstraints = false
        suggestionsView.isHidden = true
        containerView.addSubview(suggestionsView)
        
        NSLayoutConstraint.activate([
            suggestionsView.leadingAnchor.constraint(equalTo: containerView.leadingAnchor, constant: 8),
            suggestionsView.trailingAnchor.constraint(equalTo: containerView.trailingAnchor, constant: -8),
            suggestionsView.topAnchor.constraint(equalTo: containerView.topAnchor, constant: 4),
            suggestionsView.heightAnchor.constraint(equalToConstant: 44)
        ])
        
        // Main keyboard area (with "Next Keyboard" button)
        mainKeyboardView = UIView()
        mainKeyboardView.translatesAutoresizingMaskIntoConstraints = false
        containerView.addSubview(mainKeyboardView)
        
        NSLayoutConstraint.activate([
            mainKeyboardView.leadingAnchor.constraint(equalTo: containerView.leadingAnchor),
            mainKeyboardView.trailingAnchor.constraint(equalTo: containerView.trailingAnchor),
            mainKeyboardView.topAnchor.constraint(equalTo: suggestionsView.bottomAnchor, constant: 4),
            mainKeyboardView.bottomAnchor.constraint(equalTo: containerView.bottomAnchor),
            mainKeyboardView.heightAnchor.constraint(equalToConstant: 50)
        ])
        
        setupKeyboardButtons()
    }
    
    private func setupKeyboardButtons() {
        let stackView = UIStackView()
        stackView.axis = .horizontal
        stackView.distribution = .fillEqually
        stackView.spacing = 8
        stackView.translatesAutoresizingMaskIntoConstraints = false
        mainKeyboardView.addSubview(stackView)
        
        NSLayoutConstraint.activate([
            stackView.leadingAnchor.constraint(equalTo: mainKeyboardView.leadingAnchor, constant: 8),
            stackView.trailingAnchor.constraint(equalTo: mainKeyboardView.trailingAnchor, constant: -8),
            stackView.centerYAnchor.constraint(equalTo: mainKeyboardView.centerYAnchor),
            stackView.heightAnchor.constraint(equalToConstant: 40)
        ])
        
        // ThriftShop button
        let thriftShopButton = createButton(title: "🏷️ ThriftShop", action: #selector(showAllCodes))
        stackView.addArrangedSubview(thriftShopButton)
        
        // Next keyboard button
        let nextKeyboardButton = createButton(title: "🌐", action: #selector(handleInputModeList(from:with:)))
        nextKeyboardButton.addTarget(self, action: #selector(handleInputModeList(from:with:)), for: .allTouchEvents)
        stackView.addArrangedSubview(nextKeyboardButton)
    }
    
    private func createButton(title: String, action: Selector) -> UIButton {
        let button = UIButton(type: .system)
        button.setTitle(title, for: .normal)
        button.titleLabel?.font = .systemFont(ofSize: 14, weight: .medium)
        button.backgroundColor = UIColor.systemGray5
        button.layer.cornerRadius = 8
        button.addTarget(self, action: action, for: .touchUpInside)
        return button
    }
    
    // MARK: - Context Detection
    
    private func detectContext() {
        // Try to detect which app/merchant we're in
        // This is limited on iOS - we mainly rely on text context
        
        if let hostBundleID = self.parent?.value(forKey: "_hostBundleID") as? String {
            currentMerchant = merchantFromBundleID(hostBundleID)
        }
        
        // Fetch codes for current context
        fetchCodesForMerchant(currentMerchant)
    }
    
    private func merchantFromBundleID(_ bundleID: String) -> String? {
        // Map known app bundle IDs to merchants
        let bundleToMerchant: [String: String] = [
            "com.zalando.iphone": "zalando.com",
            "com.asos.asos": "asos.com",
            "com.nike.omega": "nike.com",
            "com.hm.iosapp": "hm.com",
            "com.amazon.Amazon": "amazon.fr",
            "com.shein.app": "shein.com",
            "com.booking.BookingApp": "booking.com",
            "com.ubercab.UberEats": "ubereats.com",
            "com.deliveroo.orderapp": "deliveroo.fr",
            "com.sephora.sephorafrance": "sephora.fr",
        ]
        return bundleToMerchant[bundleID]
    }
    
    private func isPromoCodeContext(_ text: String) -> Bool {
        let promoKeywords = [
            "code", "promo", "coupon", "discount", "réduction", "remise",
            "voucher", "bon", "offre", "rabais", "promocode", "gift"
        ]
        return promoKeywords.contains { text.contains($0) }
    }
    
    // MARK: - Code Management
    
    private func loadCachedCodes() {
        // Load codes from shared UserDefaults (App Group)
        if let sharedDefaults = UserDefaults(suiteName: "group.me.thriftshop.app"),
           let codesData = sharedDefaults.data(forKey: "cachedCodes"),
           let codes = try? JSONDecoder().decode([CachedCode].self, from: codesData) {
            availableCodes = codes.map { 
                PromoCode(code: $0.code, discount: $0.discount, merchant: $0.merchant, successRate: $0.successRate)
            }
        }
    }
    
    private func fetchCodesForMerchant(_ merchant: String?) {
        // In production, this would fetch from API via App Group shared container
        // For now, use cached codes filtered by merchant
        
        if let merchant = merchant {
            availableCodes = availableCodes.filter { $0.merchant == merchant }
        }
        
        // Sort by success rate
        availableCodes.sort { $0.successRate > $1.successRate }
    }
    
    // MARK: - Suggestions UI
    
    private func showCodeSuggestions() {
        guard !availableCodes.isEmpty else { return }
        
        // Clear existing suggestions
        suggestionsView.arrangedSubviews.forEach { $0.removeFromSuperview() }
        
        // Add top 3 codes as suggestions
        for code in availableCodes.prefix(3) {
            let button = createCodeSuggestionButton(code)
            suggestionsView.addArrangedSubview(button)
        }
        
        suggestionsView.isHidden = false
        isShowingSuggestions = true
    }
    
    private func hideSuggestions() {
        suggestionsView.isHidden = true
        isShowingSuggestions = false
    }
    
    private func createCodeSuggestionButton(_ code: PromoCode) -> UIButton {
        let button = UIButton(type: .system)
        
        let title = "\(code.code) • \(code.discount)"
        button.setTitle(title, for: .normal)
        button.titleLabel?.font = .systemFont(ofSize: 13, weight: .semibold)
        button.backgroundColor = UIColor(red: 139/255, green: 92/255, blue: 246/255, alpha: 0.2)
        button.setTitleColor(UIColor(red: 139/255, green: 92/255, blue: 246/255, alpha: 1), for: .normal)
        button.layer.cornerRadius = 8
        button.layer.borderWidth = 1
        button.layer.borderColor = UIColor(red: 139/255, green: 92/255, blue: 246/255, alpha: 0.5).cgColor
        
        // Store code in button's tag mechanism
        button.accessibilityIdentifier = code.code
        button.addTarget(self, action: #selector(insertCode(_:)), for: .touchUpInside)
        
        return button
    }
    
    // MARK: - Actions
    
    @objc private func insertCode(_ sender: UIButton) {
        guard let code = sender.accessibilityIdentifier else { return }
        
        // Find the code object
        guard let promoCode = availableCodes.first(where: { $0.code == code }) else { return }
        
        // Insert the code into the text field
        textDocumentProxy.insertText(code)
        
        // Haptic feedback
        let generator = UIImpactFeedbackGenerator(style: .medium)
        generator.impactOccurred()
        
        // Track usage (via App Group)
        trackCodeUsage(code)
        
        // ✅ NOUVEAU : Récupérer lien d'affiliation et afficher bouton
        fetchAffiliateLinkAndShowButton(for: promoCode)
        
        // Hide suggestions after insertion
        hideSuggestions()
    }
    
    // ✅ NOUVEAU : Récupérer lien d'affiliation et afficher bouton
    private func fetchAffiliateLinkAndShowButton(for code: PromoCode) {
        guard let merchant = currentMerchant else { return }
        
        // Fetch affiliate link from API
        let apiURL = "https://api.thriftshop.me/api/affiliate/auto-apply/\(merchant)?codeId=\(code.code)"
        guard let url = URL(string: apiURL) else { return }
        
        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        request.timeoutInterval = 5.0
        
        URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
            guard let self = self,
                  let data = data,
                  let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                  let success = json["success"] as? Bool,
                  success,
                  let dataDict = json["data"] as? [String: Any],
                  let affiliateUrl = dataDict["trackingUrl"] as? String else {
                return
            }
            
            // Show button in keyboard
            DispatchQueue.main.async {
                self.showAffiliateButton(url: affiliateUrl, code: code.code)
            }
        }.resume()
    }
    
    // ✅ NOUVEAU : Afficher bouton "Finaliser via ThriftShop" dans le clavier
    private func showAffiliateButton(url: String, code: String) {
        // Add button to suggestions bar
        let button = UIButton(type: .system)
        button.setTitle("💚 Finaliser via ThriftShop", for: .normal)
        button.titleLabel?.font = .systemFont(ofSize: 12, weight: .semibold)
        button.backgroundColor = UIColor(red: 139/255, green: 92/255, blue: 246/255, alpha: 1)
        button.setTitleColor(.white, for: .normal)
        button.layer.cornerRadius = 8
        
        button.addAction(UIAction { [weak self] _ in
            // Open affiliate link in Safari
            if let url = URL(string: url) {
                self?.openURL(url)
            }
        }, for: .touchUpInside)
        
        // Add to suggestions view
        suggestionsView.addArrangedSubview(button)
        suggestionsView.isHidden = false
    }
    
    // Helper to open URL (requires App Group configuration)
    private func openURL(_ url: URL) {
        // Open via App Group shared container
        if let sharedDefaults = UserDefaults(suiteName: "group.me.thriftshop.app") {
            sharedDefaults.set(url.absoluteString, forKey: "pendingAffiliateURL")
            sharedDefaults.synchronize()
        }
        
        // Try to open via extension context
        if let extensionContext = self.extensionContext {
            extensionContext.open(url, completionHandler: nil)
        }
    }
    
    @objc private func showAllCodes() {
        // Show a full list of available codes
        // In a real implementation, this would open a custom view
        
        if availableCodes.isEmpty {
            // Show message
            let alert = UIAlertController(
                title: "ThriftShop",
                message: "Aucun code disponible pour cette app. Visitez thriftshop.me pour plus de codes!",
                preferredStyle: .alert
            )
            alert.addAction(UIAlertAction(title: "OK", style: .default))
            // Note: Can't present alerts from keyboard extension in most cases
        } else {
            showCodeSuggestions()
        }
    }
    
    private func trackCodeUsage(_ code: String) {
        // Track via shared App Group
        if let sharedDefaults = UserDefaults(suiteName: "group.me.thriftshop.app") {
            var usageHistory = sharedDefaults.array(forKey: "codeUsageHistory") as? [[String: Any]] ?? []
            usageHistory.append([
                "code": code,
                "timestamp": Date().timeIntervalSince1970,
                "merchant": currentMerchant ?? "unknown"
            ])
            sharedDefaults.set(usageHistory, forKey: "codeUsageHistory")
        }
    }
}

// MARK: - Cached Code Model

struct CachedCode: Codable {
    let code: String
    let discount: String
    let merchant: String
    let successRate: Int
}




