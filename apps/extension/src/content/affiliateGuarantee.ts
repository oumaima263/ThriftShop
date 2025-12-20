/**
 * Affiliate Guarantee System
 * 
 * Intelligent system that guarantees affiliate cookie is deposited:
 * 1. Try Alternative 3 (Natural Integration) - intercept checkout buttons
 * 2. Fallback to Alternative 4 (Contextual Message) - message near promo field
 * 3. Respect Alternative 6 (User Settings) - user can enable/disable
 */

import type { PromoCode } from '@dealdrop/shared';

interface AffiliateGuaranteeConfig {
  trackingUrl: string;
  merchantName: string;
  code: PromoCode;
  promoInput: HTMLInputElement;
}

/**
 * Main function: Try to guarantee affiliate cookie
 */
export async function guaranteeAffiliateCookie(config: AffiliateGuaranteeConfig): Promise<void> {
  const { trackingUrl, merchantName, code, promoInput } = config;
  
  // Check user settings (Alternative 6)
  const settings = await chrome.storage.local.get(['supportThriftShop', 'affiliateAutoSupport']);
  const autoSupport = settings.supportThriftShop !== false; // Default: true
  const affiliateAutoSupport = settings.affiliateAutoSupport !== false; // Default: true
  
  if (!autoSupport && !affiliateAutoSupport) {
    console.log('🚫 User disabled affiliate support');
    return;
  }
  
  // Strategy 1: Try Natural Integration (Alternative 3)
  const canIntercept = await tryNaturalIntegration(trackingUrl, merchantName);
  
  if (canIntercept) {
    console.log('✅ Using Natural Integration (Alternative 3)');
    return; // Success, no need for fallback
  }
  
  // Strategy 2: Fallback to Contextual Message (Alternative 4)
  console.log('⚠️ Natural Integration failed, using Contextual Message (Alternative 4)');
  showContextualMessage(config);
}

/**
 * Alternative 3: Natural Integration
 * Try to intercept checkout buttons to pass through affiliate link
 */
async function tryNaturalIntegration(trackingUrl: string, merchantName: string): Promise<boolean> {
  try {
    // Check if we can detect checkout buttons
    const checkoutButtons = findCheckoutButtons();
    
    if (checkoutButtons.length === 0) {
      console.log('⚠️ No checkout buttons found');
      return false;
    }
    
    console.log(`✅ Found ${checkoutButtons.length} checkout button(s), intercepting...`);
    
    // Intercept all checkout buttons
    checkoutButtons.forEach(button => {
      interceptButton(button, trackingUrl);
    });
    
    // Also watch for dynamically loaded buttons
    watchForNewButtons(trackingUrl);
    
    return true;
  } catch (error) {
    console.error('❌ Error in Natural Integration:', error);
    return false;
  }
}

/**
 * Find all checkout buttons on the page
 */
function findCheckoutButtons(): HTMLElement[] {
  const selectors = [
    // Common checkout button patterns
    'button[class*="checkout"]',
    'button[class*="check-out"]',
    'button[class*="pay"]',
    'button[class*="continue"]',
    'button[class*="proceed"]',
    'button[class*="place-order"]',
    'button[class*="finalize"]',
    'button[class*="complete"]',
    'button[class*="submit-order"]',
    
    // IDs
    '#checkout',
    '#checkout-button',
    '#pay-button',
    '#continue-button',
    '#place-order',
    
    // Data attributes
    '[data-testid*="checkout"]',
    '[data-cy*="checkout"]',
    '[data-qa*="checkout"]',
    '[data-action*="checkout"]',
    
    // Aria labels
    '[aria-label*="checkout" i]',
    '[aria-label*="pay" i]',
    '[aria-label*="continue" i]',
    
    // Links
    'a[href*="checkout"]',
    'a[href*="payment"]',
    'a[href*="pay"]',
  ];
  
  const buttons: HTMLElement[] = [];
  
  selectors.forEach(selector => {
    try {
      const elements = document.querySelectorAll<HTMLElement>(selector);
      elements.forEach(el => {
        // Check if button text suggests it's a checkout button
        const text = el.textContent?.toLowerCase() || '';
        const isCheckoutButton = 
          text.includes('checkout') ||
          text.includes('pay') ||
          text.includes('continue') ||
          text.includes('proceed') ||
          text.includes('place order') ||
          text.includes('finalize') ||
          text.includes('complete');
        
        if (isCheckoutButton || selector.includes('checkout') || selector.includes('pay')) {
          buttons.push(el);
        }
      });
    } catch (e) {
      // Invalid selector, skip
    }
  });
  
  // Remove duplicates
  return Array.from(new Set(buttons));
}

/**
 * Intercept a button to pass through affiliate link
 */
function interceptButton(button: HTMLElement, trackingUrl: string): void {
  // Mark as intercepted to avoid double interception
  if (button.dataset.thriftshopIntercepted === 'true') {
    return;
  }
  
  button.dataset.thriftshopIntercepted = 'true';
  
  // Save original behavior
  const originalOnClick = (button as any).onclick;
  const originalHref = (button as HTMLAnchorElement).href;
  
  // Strategy: Use hidden window.open to deposit cookie without breaking flow
  const interceptClick = async (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    
    console.log('🔄 Intercepting checkout button, depositing affiliate cookie...');
    
    // Open affiliate link in hidden window to deposit cookie
    const hiddenWindow = window.open(trackingUrl, '_blank', 'width=1,height=1,left=-1000,top=-1000');
    
    // Wait for cookie to be deposited (1 second)
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Close hidden window
    hiddenWindow?.close();
    
    console.log('✅ Affiliate cookie deposited, continuing with checkout...');
    
    // Continue with original behavior
    if (originalOnClick) {
      originalOnClick.call(button, e);
    } else if (originalHref) {
      window.location.href = originalHref;
    } else {
      // Trigger click event on original button
      const clickEvent = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window,
      });
      button.dispatchEvent(clickEvent);
    }
  };
  
  // Add event listener with capture to intercept early
  button.addEventListener('click', interceptClick, { capture: true });
  
  // Also intercept if it's a link
  if (button.tagName === 'A' && originalHref) {
    (button as HTMLAnchorElement).href = 'javascript:void(0)';
    button.addEventListener('click', interceptClick);
  }
}

/**
 * Watch for dynamically loaded checkout buttons
 */
function watchForNewButtons(trackingUrl: string): void {
  const observer = new MutationObserver(() => {
    const newButtons = findCheckoutButtons();
    newButtons.forEach(button => {
      if (button.dataset.thriftshopIntercepted !== 'true') {
        interceptButton(button, trackingUrl);
      }
    });
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
  
  // Also intercept clicks at document level as fallback
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const isCheckoutButton = target.matches('button[class*="checkout"], button[class*="pay"], a[href*="checkout"]');
    
    if (isCheckoutButton && target.dataset.thriftshopIntercepted !== 'true') {
      interceptButton(target, trackingUrl);
      // Trigger the intercepted click
      target.click();
    }
  }, { capture: true });
}

/**
 * Alternative 4: Contextual Message
 * Show message near promo field with affiliate link
 */
function showContextualMessage(config: AffiliateGuaranteeConfig): void {
  const { trackingUrl, merchantName, promoInput } = config;
  
  // Check if message already exists
  const existingMessage = document.querySelector('.thriftshop-contextual-message');
  if (existingMessage) {
    return;
  }
  
  // Create message element
  const message = document.createElement('div');
  message.className = 'thriftshop-contextual-message';
  message.innerHTML = `
    <div class="thriftshop-message-content">
      <span class="thriftshop-message-icon">💚</span>
      <div class="thriftshop-message-text">
        <strong>Soutenez ThriftShop</strong>
        <span class="thriftshop-message-subtitle">
          en passant par notre lien affilié, aucun changement pour vous
        </span>
      </div>
      <a href="${trackingUrl}" target="_blank" class="thriftshop-message-link" rel="noopener">
        Finaliser ici
      </a>
      <button class="thriftshop-message-close" aria-label="Fermer">×</button>
    </div>
  `;
  
  // Styles
  message.style.cssText = `
    margin-top: 12px;
    padding: 12px 16px;
    background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
    border-left: 4px solid #8B5CF6;
    border-radius: 8px;
    font-size: 14px;
    color: #1e40af;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    animation: slideDown 0.3s ease;
  `;
  
  // Add styles for child elements
  const style = document.createElement('style');
  style.textContent = `
    .thriftshop-message-content {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .thriftshop-message-icon {
      font-size: 20px;
      flex-shrink: 0;
    }
    .thriftshop-message-text {
      flex: 1;
      min-width: 200px;
    }
    .thriftshop-message-text strong {
      display: block;
      color: #1e3a8a;
      margin-bottom: 2px;
    }
    .thriftshop-message-subtitle {
      display: block;
      font-size: 12px;
      color: #3b82f6;
      opacity: 0.9;
    }
    .thriftshop-message-link {
      padding: 6px 16px;
      background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%);
      color: white;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      font-size: 13px;
      white-space: nowrap;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .thriftshop-message-link:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
    }
    .thriftshop-message-close {
      background: none;
      border: none;
      color: #64748b;
      font-size: 24px;
      line-height: 1;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .thriftshop-message-close:hover {
      color: #1e293b;
    }
    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `;
  document.head.appendChild(style);
  
  // Insert after promo input
  const parent = promoInput.parentElement;
  if (parent) {
    parent.insertBefore(message, promoInput.nextSibling);
  } else {
    promoInput.insertAdjacentElement('afterend', message);
  }
  
  // Close button handler
  const closeBtn = message.querySelector('.thriftshop-message-close');
  closeBtn?.addEventListener('click', () => {
    message.style.animation = 'slideUp 0.3s ease';
    setTimeout(() => message.remove(), 300);
  });
  
  // Auto-remove after 30 seconds
  setTimeout(() => {
    if (message.parentElement) {
      message.style.animation = 'slideUp 0.3s ease';
      setTimeout(() => message.remove(), 300);
    }
  }, 30000);
  
  // Track that message was shown
  chrome.runtime.sendMessage({
    type: 'TRACK_EVENT',
    payload: {
      event: 'affiliate_message_shown',
      merchant: merchantName,
    },
  });
}




















