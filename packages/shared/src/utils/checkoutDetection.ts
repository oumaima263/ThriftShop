/**
 * Shared Checkout Button Detection
 *
 * Nearly identical logic was duplicated between:
 * - apps/extension/src/content/affiliateGuarantee.ts
 * - apps/web/src/lib/affiliateGuarantee.ts
 *
 * This module provides the core detection and interception primitives.
 * Environment-specific wrappers (chrome.storage vs localStorage) remain in
 * their respective apps.
 */

/** CSS selectors for common checkout buttons across European e-commerce sites. */
export const CHECKOUT_BUTTON_SELECTORS = [
  // Class-based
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
] as const;

/** Keywords in button text that indicate a checkout action. */
export const CHECKOUT_TEXT_KEYWORDS = [
  'checkout',
  'pay',
  'continue',
  'proceed',
  'place order',
  'finalize',
  'complete',
] as const;

/**
 * Find all checkout buttons on the current page.
 * Works in both extension content scripts and web app contexts.
 */
export function findCheckoutButtons(): HTMLElement[] {
  const buttons: HTMLElement[] = [];

  for (const selector of CHECKOUT_BUTTON_SELECTORS) {
    try {
      const elements = document.querySelectorAll<HTMLElement>(selector);
      elements.forEach(el => {
        const text = el.textContent?.toLowerCase() || '';
        const isCheckoutButton =
          CHECKOUT_TEXT_KEYWORDS.some(kw => text.includes(kw)) ||
          selector.includes('checkout') ||
          selector.includes('pay');

        if (isCheckoutButton) {
          buttons.push(el);
        }
      });
    } catch {
      // Invalid selector, skip
    }
  }

  return Array.from(new Set(buttons));
}

/**
 * Intercept a button click to deposit an affiliate cookie via a hidden window,
 * then continue with the original button behavior.
 */
export function interceptButton(button: HTMLElement, trackingUrl: string): void {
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

    // Open affiliate link in hidden window to deposit cookie
    const hiddenWindow = window.open(
      trackingUrl,
      '_blank',
      'width=1,height=1,left=-1000,top=-1000'
    );

    // Wait for cookie to be deposited
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Close hidden window
    hiddenWindow?.close();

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
 * Watch for dynamically loaded checkout buttons via MutationObserver.
 */
export function watchForNewButtons(trackingUrl: string): void {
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
