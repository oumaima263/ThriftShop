/**
 * Affiliate Guarantee System
 * 
 * Intelligent system that guarantees affiliate cookie is deposited:
 * 1. Try Alternative 3 (Natural Integration) - intercept checkout buttons
 * 2. Fallback to Alternative 4 (Contextual Message) - message near promo field
 * 3. Respect Alternative 6 (User Settings) - user can enable/disable
 */

import type { PromoCode } from '@dealdrop/shared';
import { findCheckoutButtons, interceptButton, watchForNewButtons } from '@dealdrop/shared';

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

// findCheckoutButtons, interceptButton, and watchForNewButtons
// are now imported from @dealdrop/shared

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




















