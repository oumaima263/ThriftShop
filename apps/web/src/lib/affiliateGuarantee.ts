/**
 * Affiliate Guarantee System for Web
 * 
 * Intelligent system that guarantees affiliate cookie is deposited:
 * 1. Try Alternative 3 (Natural Integration) - intercept checkout buttons (if on merchant site)
 * 2. Fallback to Alternative 4 (Contextual Message) - message near code
 * 3. Respect Alternative 6 (User Settings) - user can enable/disable
 */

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

/**
 * Find all checkout buttons on the page
 */
function findCheckoutButtons(): HTMLElement[] {
  const selectors = [
    'button[class*="checkout"]',
    'button[class*="check-out"]',
    'button[class*="pay"]',
    'button[class*="continue"]',
    'button[class*="proceed"]',
    'button[class*="place-order"]',
    'button[class*="finalize"]',
    'button[class*="complete"]',
    '#checkout',
    '#checkout-button',
    '#pay-button',
    '#continue-button',
    '#place-order',
    '[data-testid*="checkout"]',
    '[data-cy*="checkout"]',
    '[aria-label*="checkout" i]',
    'a[href*="checkout"]',
    'a[href*="payment"]',
  ];
  
  const buttons: HTMLElement[] = [];
  
  selectors.forEach(selector => {
    try {
      const elements = document.querySelectorAll<HTMLElement>(selector);
      elements.forEach(el => {
        const text = el.textContent?.toLowerCase() || '';
        const isCheckoutButton = 
          text.includes('checkout') ||
          text.includes('pay') ||
          text.includes('continue') ||
          text.includes('proceed') ||
          text.includes('place order') ||
          text.includes('finalize');
        
        if (isCheckoutButton || selector.includes('checkout') || selector.includes('pay')) {
          buttons.push(el);
        }
      });
    } catch (e) {
      // Invalid selector, skip
    }
  });
  
  return Array.from(new Set(buttons));
}

/**
 * Intercept a button using invisible window.open (most transparent method)
 */
function interceptButton(button: HTMLElement, trackingUrl: string): void {
  if (button.dataset.thriftshopIntercepted === 'true') {
    return;
  }
  
  button.dataset.thriftshopIntercepted = 'true';
  
  const originalOnClick = (button as any).onclick;
  const originalHref = (button as HTMLAnchorElement).href;
  
  const interceptClick = async (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    
    console.log('🔄 Depositing affiliate cookie via invisible window...');
    
    // Use invisible window.open to deposit cookie (most transparent)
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
      const clickEvent = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window,
      });
      button.dispatchEvent(clickEvent);
    }
  };
  
  button.addEventListener('click', interceptClick, { capture: true });
  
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
}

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
  
  // Validate trackingUrl to prevent XSS
  let safeTrackingUrl: string;
  try {
    const parsed = new URL(trackingUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      console.error('Invalid tracking URL protocol');
      return;
    }
    safeTrackingUrl = parsed.href;
  } catch {
    console.error('Invalid tracking URL');
    return;
  }

  // Create message element using safe DOM methods
  const message = document.createElement('div');
  message.id = `affiliate-message-${config.codeId}`;
  message.className = 'thriftshop-contextual-message';

  const content = document.createElement('div');
  content.className = 'thriftshop-message-content';

  const icon = document.createElement('span');
  icon.className = 'thriftshop-message-icon';
  icon.textContent = '💚';

  const textDiv = document.createElement('div');
  textDiv.className = 'thriftshop-message-text';
  const strong = document.createElement('strong');
  strong.textContent = 'Soutenez ThriftShop';
  const subtitle = document.createElement('span');
  subtitle.className = 'thriftshop-message-subtitle';
  subtitle.textContent = 'en passant par notre lien affilié, aucun changement pour vous';
  textDiv.appendChild(strong);
  textDiv.appendChild(subtitle);

  const link = document.createElement('a');
  link.href = safeTrackingUrl;
  link.target = '_blank';
  link.className = 'thriftshop-message-link';
  link.rel = 'noopener';
  link.textContent = 'Finaliser ici';

  const closeBtn = document.createElement('button');
  closeBtn.className = 'thriftshop-message-close';
  closeBtn.setAttribute('aria-label', 'Fermer');
  closeBtn.textContent = '×';

  content.appendChild(icon);
  content.appendChild(textDiv);
  content.appendChild(link);
  content.appendChild(closeBtn);
  message.appendChild(content);
  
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
  closeBtn.addEventListener('click', () => {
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




















