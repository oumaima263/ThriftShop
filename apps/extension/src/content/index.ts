/**
 * ThriftShop Extension - Content Script
 * 
 * Main entry point for content script that:
 * 1. Listens for messages from ThriftShop website
 * 2. Initializes auto-fill functionality
 * 3. Detects promo code fields
 * 4. Communicates with background script
 */

import { initAutoFill, storePendingCode } from '../services/autoFill';
import { detectPromoCodeInput } from './detector';
import { PromoCodeApplier } from './applier';

// Initialize auto-fill when page loads
initAutoFill();

/**
 * Listen for messages from ThriftShop website
 * When user clicks "Shop Now" on thriftshop.me, the page sends a postMessage
 */
window.addEventListener('message', async (event) => {
  // Only accept messages from our own origin or thriftshop.me
  if (event.origin !== window.location.origin && !event.origin.includes('thriftshop.me')) {
    return;
  }

  const message = event.data;

  if (message.type === 'THRIFTSHOP_STORE_CODE') {
    const { code, merchant } = message.payload || {};
    
    if (code && merchant) {
      console.log('📨 Received code from ThriftShop:', code, 'for', merchant);
      
      // Store the code for auto-fill
      await storePendingCode(code, merchant);
      
      // Also store in localStorage as backup
      try {
        localStorage.setItem('thriftshop_pending_code', JSON.stringify({
          code,
          merchant,
          timestamp: Date.now(),
        }));
      } catch (e) {
        // localStorage might be blocked, that's ok
      }
      
      // Try to auto-fill immediately if we're already on the merchant site
      const currentHost = window.location.hostname.replace('www.', '');
      const merchantHost = merchant.replace('www.', '');
      
      if (currentHost.includes(merchantHost) || merchantHost.includes(currentHost)) {
        console.log('🎯 Already on merchant site, attempting auto-fill...');
        // Re-initialize auto-fill to trigger immediately
        setTimeout(() => {
          initAutoFill();
        }, 500);
      }
    }
  }
});

/**
 * Listen for messages from extension popup/background
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'AUTO_FILL_CODE') {
    const { code } = message.payload || {};
    
    if (code) {
      const promoInput = detectPromoCodeInput();
      
      if (promoInput) {
        const applier = new PromoCodeApplier(promoInput);
        applier.applyCode(code)
          .then((success) => {
            sendResponse({ success });
          })
          .catch((error) => {
            console.error('Auto-fill error:', error);
            sendResponse({ success: false, error: error.message });
          });
        
        return true; // Keep channel open for async response
      } else {
        sendResponse({ success: false, error: 'No promo code field found' });
      }
    }
  }
  
  if (message.type === 'DETECT_PROMO_FIELD') {
    const promoInput = detectPromoCodeInput();
    sendResponse({ found: !!promoInput });
  }
  
  return false;
});

/**
 * Watch for dynamic content changes (SPAs, lazy loading)
 * Re-run auto-fill when new content is added
 */
let lastCheck = 0;
const observer = new MutationObserver(() => {
  // Debounce: only check every 2 seconds
  if (lastCheck && Date.now() - lastCheck < 2000) {
    return;
  }
  lastCheck = Date.now();
  
  // Check if promo field appeared
  const promoInput = detectPromoCodeInput();
  if (promoInput) {
    // Re-initialize auto-fill
    setTimeout(() => {
      initAutoFill();
    }, 1000);
  }
});

// Start observing when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  });
} else {
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
}

console.log('🛍️ ThriftShop extension content script loaded');
