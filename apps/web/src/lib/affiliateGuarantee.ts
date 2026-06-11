/**
 * Affiliate Guarantee System for Web
 * 
 * Intelligent system that guarantees affiliate cookie is deposited:
 * 1. Try Alternative 3 (Natural Integration) - intercept checkout buttons (if on merchant site)
 * 2. Fallback to Alternative 4 (Contextual Message) - message near code
 * 3. Respect Alternative 6 (User Settings) - user can enable/disable
 */

import { findCheckoutButtons, interceptButton, watchForNewButtons } from '@dealdrop/shared';

interface AffiliateGuaranteeConfig {
  trackingUrl: string;
  merchantDomain: string;
  codeId: string;
  codeElement: HTMLElement;
}

/**
 * Main function: Try to guarantee affiliate cookie
 */
export async function guaranteeAffiliateCookie(config: AffiliateGuaranteeConfig): Promise<void> {
  const { trackingUrl, merchantDomain, codeElement } = config;
  
  // Check user settings (Alternative 6) - stored in localStorage
  const supportThriftShop = localStorage.getItem('supportThriftShop') !== 'false'; // Default: true
  const affiliateAutoSupport = localStorage.getItem('affiliateAutoSupport') !== 'false'; // Default: true
  
  if (!supportThriftShop && !affiliateAutoSupport) {
    console.log('🚫 User disabled affiliate support');
    return;
  }
  
  // Check if we're on the merchant's website
  const currentDomain = window.location.hostname.replace('www.', '');
  const isOnMerchantSite = currentDomain === merchantDomain || currentDomain.includes(merchantDomain);
  
  // Strategy 1: Try Natural Integration (Alternative 3) - only if on merchant site
  if (isOnMerchantSite && affiliateAutoSupport) {
    const canIntercept = await tryNaturalIntegration(trackingUrl, merchantDomain);
    
    if (canIntercept) {
      console.log('✅ Using Natural Integration (Alternative 3)');
      return; // Success, no need for fallback
    }
  }
  
  // Strategy 2: Fallback to Contextual Message (Alternative 4)
  console.log('⚠️ Natural Integration not available, using Contextual Message (Alternative 4)');
  showContextualMessage(config);
}

/**
 * Alternative 3: Natural Integration
 * Try to intercept checkout buttons to pass through affiliate link
 */
async function tryNaturalIntegration(trackingUrl: string, merchantDomain: string): Promise<boolean> {
  try {
    // Check if we can detect checkout buttons
    const checkoutButtons = findCheckoutButtons();
    
    if (checkoutButtons.length === 0) {
      console.log('⚠️ No checkout buttons found');
      return false;
    }
    
    console.log(`✅ Found ${checkoutButtons.length} checkout button(s), intercepting...`);
    
    // Intercept all checkout buttons using invisible window.open (most transparent)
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
 * Show message near code with affiliate link
 */
function showContextualMessage(config: AffiliateGuaranteeConfig): void {
  const { trackingUrl, codeElement } = config;
  
  // Check if message already exists
  const existingMessage = document.getElementById(`affiliate-message-${config.codeId}`);
  if (existingMessage) {
    return;
  }
  
  // Create message element
  const message = document.createElement('div');
  message.id = `affiliate-message-${config.codeId}`;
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
  
  // Insert after code element
  codeElement.insertAdjacentElement('afterend', message);
  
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
}




















