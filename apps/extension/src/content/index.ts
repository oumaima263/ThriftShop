/**
 * DealDrop Extension - Content Script
 * Detects checkout pages and promo code inputs, handles auto-apply
 */

import { detectPromoCodeInput, injectDealDropUI } from './detector';
import { PromoCodeApplier } from './applier';
import type { PromoCode } from '@dealdrop/shared';
import { monitorPurchaseCompletion } from './conversionTracker';

// State
let currentCodes: PromoCode[] = [];
let isCheckoutPage = false;
let promoInput: HTMLInputElement | null = null;
let uiInjected = false;

// Initialize content script
async function init() {
  console.log('🎯 DealDrop content script loaded');
  
  // Get current domain
  const domain = window.location.hostname.replace('www.', '');
  
  // Check if this looks like a checkout page
  isCheckoutPage = detectCheckoutPage();
  
  if (isCheckoutPage) {
    console.log('🛒 Checkout page detected!');
    
    // Find promo code input
    promoInput = detectPromoCodeInput();
    
    if (promoInput) {
      console.log('🎫 Promo code input found!');
      
      // Fetch codes for this merchant
      const response = await chrome.runtime.sendMessage({
        type: 'GET_CODES',
        payload: { domain },
      });
      
      currentCodes = response.codes || [];
      
      if (currentCodes.length > 0) {
        console.log(`✨ Found ${currentCodes.length} codes for ${domain}`);
        
        // Inject DealDrop UI near the promo input
        if (!uiInjected) {
          injectDealDropUI(promoInput, currentCodes, handleApplyCode);
          uiInjected = true;
        }
        
        // Check settings for auto-apply
        const settings = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
        
        if (settings.autoApply) {
          // Auto-apply best code
          await autoApplyBestCode();
          
          // ✅ NEW: Guarantee affiliate cookie after code is applied
          if (currentCodes.length > 0) {
            const bestCode = currentCodes[0];
            
            // Get affiliate link
            try {
              const affiliateResponse = await chrome.runtime.sendMessage({
                type: 'GET_AFFILIATE_LINK',
                payload: { 
                  domain,
                  codeId: bestCode.id
                },
              });
              
              if (affiliateResponse?.trackingUrl) {
                // Import and use affiliate guarantee system
                const { guaranteeAffiliateCookie } = await import('./affiliateGuarantee');
                
                await guaranteeAffiliateCookie({
                  trackingUrl: affiliateResponse.trackingUrl,
                  merchantName: domain,
                  code: bestCode,
                  promoInput: promoInput,
                });
              }
            } catch (error) {
              console.warn('Failed to get affiliate link:', error);
            }
          }
        }
      }
    }
  }
  
  // Setup mutation observer to detect dynamically loaded inputs
  setupMutationObserver(domain);
}

/**
 * Detect if current page is a checkout/cart page
 */
function detectCheckoutPage(): boolean {
  const url = window.location.href.toLowerCase();
  const checkoutKeywords = [
    'checkout', 'cart', 'panier', 'warenkorb', 'carrito', 'carrello',
    'basket', 'order', 'payment', 'paiement', 'zahlung', 'pago',
    'kasse', 'caisse', 'cassa', 'afrekenen', 'koszyk', 'košík'
  ];
  
  // Check URL
  if (checkoutKeywords.some(keyword => url.includes(keyword))) {
    return true;
  }
  
  // Check page content
  const pageText = document.body?.innerText?.toLowerCase() || '';
  const checkoutIndicators = [
    'promo code', 'discount code', 'coupon code', 'voucher',
    'code promo', 'code de réduction', 'gutscheincode', 'rabattcode',
    'código promocional', 'codice sconto', 'kortingscode'
  ];
  
  return checkoutIndicators.some(indicator => pageText.includes(indicator));
}

/**
 * Setup mutation observer for dynamic content
 */
function setupMutationObserver(domain: string) {
  const observer = new MutationObserver(async (mutations) => {
    // Check for new promo inputs
    if (!promoInput || !document.contains(promoInput)) {
      promoInput = detectPromoCodeInput();
      
      if (promoInput && !uiInjected && currentCodes.length > 0) {
        injectDealDropUI(promoInput, currentCodes, handleApplyCode);
        uiInjected = true;
      }
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
}

/**
 * Handle applying a promo code
 */
async function handleApplyCode(code: PromoCode): Promise<boolean> {
  if (!promoInput) return false;
  
  const applier = new PromoCodeApplier(promoInput);
  const success = await applier.applyCode(code.code);
  
  // Track usage
  await chrome.runtime.sendMessage({
    type: 'TRACK_USAGE',
    payload: {
      codeId: code.id,
      success,
      savings: success ? estimateSavings(code) : 0,
    },
  });
  
  if (success) {
    showSuccessNotification(code);
    
    const domain = window.location.hostname.replace('www.', '');
    
    // ✅ NOUVEAU : Garantir cookie d'affiliation après application manuelle
    try {
      const affiliateResponse = await chrome.runtime.sendMessage({
        type: 'GET_AFFILIATE_LINK',
        payload: { 
          domain,
          codeId: code.id
        },
      });
      
      if (affiliateResponse?.trackingUrl && promoInput) {
        const { guaranteeAffiliateCookie } = await import('./affiliateGuarantee');
        await guaranteeAffiliateCookie({
          trackingUrl: affiliateResponse.trackingUrl,
          merchantName: domain,
          code: code,
          promoInput: promoInput,
        });
      }
    } catch (error) {
      console.warn('Failed to guarantee affiliate cookie after manual apply:', error);
    }
    
    // ✅ Start monitoring for purchase completion
    await monitorPurchaseCompletion(domain, code.id);
  }
  
  return success;
}

/**
 * Auto-apply the best available code
 */
async function autoApplyBestCode(): Promise<void> {
  if (!promoInput || currentCodes.length === 0) return;
  
  // Sort by success rate and discount value
  const sortedCodes = [...currentCodes].sort((a, b) => {
    // Prioritize verified codes with high success rate
    const scoreA = (a.successRate || 0) * (a.discountValue || 0);
    const scoreB = (b.successRate || 0) * (b.discountValue || 0);
    return scoreB - scoreA;
  });
  
  const applier = new PromoCodeApplier(promoInput);
  
  for (const code of sortedCodes) {
    console.log(`🔄 Trying code: ${code.code}`);
    
    const success = await applier.applyCode(code.code);
    
    if (success) {
      console.log(`✅ Code ${code.code} applied successfully!`);
      
      await chrome.runtime.sendMessage({
        type: 'TRACK_USAGE',
        payload: {
          codeId: code.id,
          success: true,
          savings: estimateSavings(code),
        },
      });
      
      showSuccessNotification(code);
      
      // ✅ Start monitoring for purchase completion
      await monitorPurchaseCompletion(domain, code.id);
      
      break;
    }
    
    // Small delay between attempts
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

/**
 * Estimate savings from a code
 */
function estimateSavings(code: PromoCode): number {
  // Try to find total price on page
  const priceElements = document.querySelectorAll('[class*="total"], [class*="price"], [class*="amount"]');
  
  for (const el of priceElements) {
    const text = el.textContent || '';
    const match = text.match(/[\d,.]+/);
    
    if (match) {
      const price = parseFloat(match[0].replace(',', '.'));
      
      if (code.discountType === 'PERCENTAGE') {
        return price * (code.discountValue / 100);
      } else if (code.discountType === 'FIXED_AMOUNT') {
        return code.discountValue;
      }
    }
  }
  
  return code.discountValue || 0;
}

/**
 * Show success notification
 */
function showSuccessNotification(code: PromoCode) {
  const notification = document.createElement('div');
  notification.id = 'dealdrop-notification';
  notification.innerHTML = `
    <div class="dealdrop-success">
      <span class="dealdrop-icon">🎉</span>
      <div class="dealdrop-message">
        <strong>DealDrop saved you money!</strong>
        <span>Code "${code.code}" applied - ${code.discountValue}${code.discountType === 'PERCENTAGE' ? '%' : '€'} off</span>
      </div>
      <button class="dealdrop-close">&times;</button>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Auto-remove after 5 seconds
  setTimeout(() => {
    notification.remove();
  }, 5000);
  
  // Close button
  notification.querySelector('.dealdrop-close')?.addEventListener('click', () => {
    notification.remove();
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}






