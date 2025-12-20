/**
 * ThriftShop Content Script
 * 
 * Injected into all web pages to:
 * 1. Detect promo code input fields
 * 2. Communicate with background service worker
 * 3. Auto-fill coupon codes
 * 4. Show UI for coupon selection
 * 
 * Compatible with: Safari (iOS/macOS), Chrome, Edge, Firefox
 */

(function() {
  'use strict';

  console.log('🛍️ ThriftShop: Content script loaded on', window.location.hostname);

  // ============================================================
  // CONFIGURATION
  // ============================================================

  const CONFIG = {
    // Keywords to identify coupon input fields (multi-language)
    TARGET_KEYWORDS: [
      // English
      'coupon', 'promo', 'discount', 'voucher', 'code', 'gift',
      // French
      'reduction', 'remise', 'bon', 'promocode',
      // German
      'gutschein', 'rabatt', 'aktionscode',
      // Spanish
      'codigo', 'descuento', 'cupon',
      // Italian
      'codice', 'sconto', 'buono',
      // Portuguese
      'cupom', 'desconto',
      // Dutch
      'kortingscode', 'voucher'
    ],
    
    // Debounce delay for DOM scanning (ms)
    SCAN_DELAY: 500,
    
    // ThriftShop brand colors
    COLORS: {
      primary: '#A855F7',
      success: '#22C55E',
      background: '#1A1A1A',
      text: '#FFFFFF'
    }
  };

  // State
  let scanTimeout = null;
  let detectedInputs = new Set();
  let availableCoupons = [];
  let selectedCouponIndex = 0;

  // ============================================================
  // DOM SCANNING - DETECT COUPON FIELDS
  // ============================================================

  /**
   * Find all coupon input fields on the page
   */
  function findCouponInputs() {
    const inputs = document.querySelectorAll(
      'input[type="text"], input[type="search"], input:not([type]), input[type=""]'
    );
    
    let foundNew = false;

    inputs.forEach(input => {
      // Skip already processed inputs
      if (input.dataset.thriftshopProcessed) return;
      
      // Skip hidden or disabled inputs
      if (input.offsetParent === null || input.disabled) return;

      // Analyze input attributes
      const attributes = [
        input.id || '',
        input.name || '',
        input.placeholder || '',
        input.getAttribute('aria-label') || '',
        input.getAttribute('data-testid') || '',
        input.className || ''
      ].join(' ').toLowerCase();

      // Check for keyword match
      const isMatch = CONFIG.TARGET_KEYWORDS.some(keyword => 
        attributes.includes(keyword)
      );

      if (isMatch) {
        console.log('🎯 ThriftShop: Coupon field detected!', {
          id: input.id,
          name: input.name,
          placeholder: input.placeholder
        });
        
        foundNew = true;
        onCouponFieldDetected(input);
      }
    });

    return foundNew;
  }

  /**
   * Called when a coupon input field is detected
   */
  function onCouponFieldDetected(input) {
    // Mark as processed
    input.dataset.thriftshopProcessed = 'true';
    detectedInputs.add(input);

    // Add visual indicator
    highlightInput(input);

    // Request coupons from background script
    requestCouponsForDomain();

    // Listen for focus to show selection UI
    input.addEventListener('focus', () => showCouponSelector(input));
  }

  /**
   * Highlight detected input field
   */
  function highlightInput(input) {
    input.style.transition = 'all 0.3s ease';
    input.style.border = `2px solid ${CONFIG.COLORS.primary}`;
    input.style.boxShadow = `0 0 0 3px ${CONFIG.COLORS.primary}33`;
  }

  // ============================================================
  // COMMUNICATION WITH BACKGROUND SCRIPT
  // ============================================================

  /**
   * Request coupons for current domain from background
   */
  function requestCouponsForDomain() {
    const domain = window.location.hostname.replace('www.', '');
    
    console.log('📡 ThriftShop: Requesting coupons for', domain);

    // Use browser API (works in Safari, Firefox) or chrome API
    const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

    browserAPI.runtime.sendMessage({
      type: 'GET_COUPONS',
      domain: domain,
      url: window.location.href
    }).then(response => {
      console.log('📦 ThriftShop: Received coupons', response);
      
      if (response && response.coupons && response.coupons.length > 0) {
        availableCoupons = response.coupons;
        selectedCouponIndex = 0;
        
        // Show notification
        showCouponNotification(availableCoupons.length);
        
        // Update any visible selectors
        updateCouponSelectors();
      }
    }).catch(error => {
      console.error('❌ ThriftShop: Error requesting coupons', error);
    });
  }

  /**
   * Report coupon usage result to background
   */
  function reportCouponResult(code, success, savings = null) {
    const browserAPI = typeof browser !== 'undefined' ? browser : chrome;
    
    browserAPI.runtime.sendMessage({
      type: 'REPORT_RESULT',
      code: code,
      success: success,
      savings: savings,
      domain: window.location.hostname
    }).catch(console.error);
  }

  // ============================================================
  // INPUT FILLING - THE "REACT HACK"
  // ============================================================

  /**
   * Fill input field with coupon code
   * Works with React, Vue, Angular, and vanilla JS sites
   */
  function fillInput(input, code) {
    console.log('💉 ThriftShop: Injecting code', code);

    // Focus the input
    input.focus();

    // Method 1: Native setter (bypasses React's synthetic events)
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype, 
      'value'
    ).set;
    
    nativeInputValueSetter.call(input, code);

    // Method 2: Dispatch events that frameworks listen to
    const events = [
      new Event('input', { bubbles: true, cancelable: true }),
      new Event('change', { bubbles: true, cancelable: true }),
      new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
      new KeyboardEvent('keyup', { bubbles: true, key: 'Enter' })
    ];

    events.forEach(event => input.dispatchEvent(event));

    // Method 3: For very stubborn React apps
    const reactKey = Object.keys(input).find(key => 
      key.startsWith('__reactFiber$') || 
      key.startsWith('__reactProps$') ||
      key.startsWith('__reactEventHandlers$')
    );
    
    if (reactKey) {
      const reactInstance = input[reactKey];
      if (reactInstance && reactInstance.onChange) {
        reactInstance.onChange({ target: { value: code } });
      }
    }

    // Visual feedback
    input.style.backgroundColor = `${CONFIG.COLORS.success}22`;
    setTimeout(() => {
      input.style.backgroundColor = '';
    }, 1000);

    console.log('✅ ThriftShop: Code injected successfully!');
    
    // Report success
    reportCouponResult(code, true);
    
    return true;
  }

  // ============================================================
  // UI COMPONENTS
  // ============================================================

  /**
   * Show notification that coupons are available
   */
  function showCouponNotification(count) {
    // Remove existing notification
    const existing = document.getElementById('thriftshop-notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.id = 'thriftshop-notification';
    notification.innerHTML = `
      <div style="
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, ${CONFIG.COLORS.primary}, #EC4899);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(168, 85, 247, 0.4);
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 12px;
        animation: thriftshop-slide-in 0.3s ease;
        cursor: pointer;
      " onclick="this.parentElement.remove()">
        <span style="font-size: 24px;">🎫</span>
        <div>
          <div style="font-weight: 700;">ThriftShop</div>
          <div style="opacity: 0.9;">${count} code${count > 1 ? 's' : ''} promo disponible${count > 1 ? 's' : ''}!</div>
        </div>
        <span style="margin-left: 8px; opacity: 0.7;">✕</span>
      </div>
    `;

    // Add animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes thriftshop-slide-in {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // Auto-hide after 5 seconds
    setTimeout(() => notification.remove(), 5000);
  }

  /**
   * Show coupon selector UI near the input field
   */
  function showCouponSelector(input) {
    if (availableCoupons.length === 0) return;

    // Remove existing selector
    const existing = document.getElementById('thriftshop-selector');
    if (existing) existing.remove();

    const rect = input.getBoundingClientRect();
    
    const selector = document.createElement('div');
    selector.id = 'thriftshop-selector';
    selector.innerHTML = `
      <div style="
        position: fixed;
        top: ${rect.bottom + window.scrollY + 8}px;
        left: ${rect.left + window.scrollX}px;
        width: ${Math.max(rect.width, 320)}px;
        background: ${CONFIG.COLORS.background};
        border: 1px solid #333;
        border-radius: 12px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        overflow: hidden;
      ">
        <div style="
          padding: 12px 16px;
          background: linear-gradient(135deg, ${CONFIG.COLORS.primary}22, transparent);
          border-bottom: 1px solid #333;
          display: flex;
          align-items: center;
          gap: 8px;
        ">
          <span style="font-size: 20px;">🎫</span>
          <span style="color: white; font-weight: 600;">Choisissez un code promo</span>
        </div>
        <div id="thriftshop-coupon-list" style="max-height: 300px; overflow-y: auto;">
          ${availableCoupons.map((coupon, index) => `
            <div 
              class="thriftshop-coupon-item"
              data-index="${index}"
              style="
                padding: 12px 16px;
                border-bottom: 1px solid #222;
                cursor: pointer;
                transition: background 0.2s;
                ${index === selectedCouponIndex ? `background: ${CONFIG.COLORS.primary}22;` : ''}
              "
              onmouseover="this.style.background='${CONFIG.COLORS.primary}22'"
              onmouseout="this.style.background='${index === selectedCouponIndex ? CONFIG.COLORS.primary + '22' : 'transparent'}'"
            >
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <code style="
                  color: ${CONFIG.COLORS.primary};
                  font-size: 16px;
                  font-weight: 700;
                  background: ${CONFIG.COLORS.primary}22;
                  padding: 4px 8px;
                  border-radius: 6px;
                ">${coupon.code}</code>
                <span style="
                  color: ${CONFIG.COLORS.success};
                  font-size: 12px;
                  font-weight: 600;
                ">${Math.round((coupon.successRate || 0.9) * 100)}% succès</span>
              </div>
              <div style="color: #888; font-size: 13px; margin-top: 6px;">
                ${formatDiscount(coupon)}
              </div>
              ${coupon.description ? `
                <div style="color: #666; font-size: 12px; margin-top: 4px;">
                  ${coupon.description}
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
        <div style="padding: 8px; background: #111; text-align: center;">
          <span style="color: #666; font-size: 11px;">
            Cliquez pour appliquer • Propulsé par ThriftShop
          </span>
        </div>
      </div>
    `;

    document.body.appendChild(selector);

    // Add click handlers
    selector.querySelectorAll('.thriftshop-coupon-item').forEach(item => {
      item.addEventListener('click', () => {
        const index = parseInt(item.dataset.index);
        const coupon = availableCoupons[index];
        
        selectedCouponIndex = index;
        fillInput(input, coupon.code);
        selector.remove();
      });
    });

    // Close on click outside
    document.addEventListener('click', function closeSelector(e) {
      if (!selector.contains(e.target) && e.target !== input) {
        selector.remove();
        document.removeEventListener('click', closeSelector);
      }
    });
  }

  /**
   * Update all visible coupon selectors
   */
  function updateCouponSelectors() {
    // Update notification if visible
    const notification = document.getElementById('thriftshop-notification');
    if (notification && availableCoupons.length > 0) {
      showCouponNotification(availableCoupons.length);
    }
  }

  /**
   * Format discount for display
   */
  function formatDiscount(coupon) {
    switch (coupon.discountType) {
      case 'PERCENTAGE':
        return `<strong style="color: ${CONFIG.COLORS.primary}">${coupon.discountValue}% de réduction</strong>`;
      case 'FIXED_AMOUNT':
        return `<strong style="color: ${CONFIG.COLORS.primary}">${coupon.discountValue}€ de réduction</strong>`;
      case 'FREE_SHIPPING':
        return `<strong style="color: ${CONFIG.COLORS.primary}">Livraison gratuite</strong>`;
      default:
        return coupon.description || '';
    }
  }

  // ============================================================
  // MUTATION OBSERVER - WATCH FOR NEW CONTENT
  // ============================================================

  const observer = new MutationObserver((mutations) => {
    // Debounce: wait for DOM to settle before scanning
    if (scanTimeout) clearTimeout(scanTimeout);
    scanTimeout = setTimeout(findCouponInputs, CONFIG.SCAN_DELAY);
  });

  // Start observing
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style', 'hidden']
  });

  // ============================================================
  // INITIALIZATION
  // ============================================================

  // Initial scan when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', findCouponInputs);
  } else {
    findCouponInputs();
  }

  // Re-scan on navigation (for SPAs)
  window.addEventListener('popstate', () => {
    setTimeout(findCouponInputs, 500);
  });

  // Expose for debugging
  window.__THRIFTSHOP__ = {
    findCouponInputs,
    fillInput,
    availableCoupons: () => availableCoupons,
    version: '1.0.0'
  };

  console.log('✅ ThriftShop: Content script initialized');

})();
























