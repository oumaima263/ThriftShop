/**
 * DealDrop - Promo Code Input Detector
 * Finds promo code input fields on checkout pages
 */

import type { PromoCode } from '@dealdrop/shared';

// Common selectors for promo code inputs across e-commerce sites
const PROMO_INPUT_SELECTORS = [
  // Generic patterns
  'input[name*="promo"]',
  'input[name*="coupon"]',
  'input[name*="discount"]',
  'input[name*="voucher"]',
  'input[name*="gift"]',
  'input[id*="promo"]',
  'input[id*="coupon"]',
  'input[id*="discount"]',
  'input[id*="voucher"]',
  'input[placeholder*="promo"]',
  'input[placeholder*="coupon"]',
  'input[placeholder*="discount"]',
  'input[placeholder*="code"]',
  
  // French patterns
  'input[name*="code_promo"]',
  'input[placeholder*="code promo"]',
  'input[placeholder*="réduction"]',
  
  // German patterns
  'input[name*="gutschein"]',
  'input[placeholder*="gutschein"]',
  'input[name*="rabatt"]',
  
  // Spanish patterns
  'input[name*="codigo"]',
  'input[placeholder*="código"]',
  'input[placeholder*="descuento"]',
  
  // Italian patterns
  'input[name*="codice"]',
  'input[placeholder*="codice sconto"]',
  
  // Dutch patterns
  'input[name*="korting"]',
  'input[placeholder*="kortingscode"]',
  
  // Data attributes
  'input[data-testid*="promo"]',
  'input[data-testid*="coupon"]',
  'input[aria-label*="promo"]',
  'input[aria-label*="coupon"]',
];

// Common selectors for the apply button
const APPLY_BUTTON_SELECTORS = [
  'button[type="submit"]',
  'button[class*="apply"]',
  'button[class*="submit"]',
  'button[id*="apply"]',
  'input[type="submit"]',
  '[class*="apply-btn"]',
  '[class*="promo-btn"]',
  'button:contains("Apply")',
  'button:contains("Appliquer")',
  'button:contains("Einlösen")',
  'button:contains("Aplicar")',
];

/**
 * Find the promo code input field on the page
 */
export function detectPromoCodeInput(): HTMLInputElement | null {
  // Try specific selectors first
  for (const selector of PROMO_INPUT_SELECTORS) {
    try {
      const input = document.querySelector(selector) as HTMLInputElement;
      if (input && isVisibleInput(input)) {
        console.log('🎯 Found promo input with selector:', selector);
        return input;
      }
    } catch (e) {
      // Invalid selector, skip
    }
  }
  
  // Fallback: scan all text inputs
  const allInputs = document.querySelectorAll('input[type="text"], input:not([type])');
  
  for (const input of allInputs) {
    if (isLikelyPromoInput(input as HTMLInputElement)) {
      console.log('🎯 Found promo input via heuristics');
      return input as HTMLInputElement;
    }
  }
  
  return null;
}

/**
 * Check if input is visible and interactable
 */
function isVisibleInput(input: HTMLInputElement): boolean {
  const style = window.getComputedStyle(input);
  const rect = input.getBoundingClientRect();
  
  return (
    style.display !== 'none' &&
    style.visibility !== 'hidden' &&
    style.opacity !== '0' &&
    rect.width > 0 &&
    rect.height > 0
  );
}

/**
 * Use heuristics to determine if an input is likely a promo code field
 */
function isLikelyPromoInput(input: HTMLInputElement): boolean {
  if (!isVisibleInput(input)) return false;
  
  const promoKeywords = [
    'promo', 'coupon', 'discount', 'voucher', 'code', 'gift',
    'promo', 'réduction', 'gutschein', 'rabatt', 'código', 'descuento',
    'codice', 'sconto', 'korting', 'cupom', 'kupon'
  ];
  
  // Check input attributes
  const attributes = [
    input.name,
    input.id,
    input.placeholder,
    input.getAttribute('aria-label'),
    input.className,
  ].filter(Boolean).join(' ').toLowerCase();
  
  if (promoKeywords.some(keyword => attributes.includes(keyword))) {
    return true;
  }
  
  // Check nearby labels
  const label = document.querySelector(`label[for="${input.id}"]`);
  if (label && promoKeywords.some(keyword => label.textContent?.toLowerCase().includes(keyword))) {
    return true;
  }
  
  // Check parent container text
  const parent = input.closest('div, form, section');
  if (parent) {
    const parentText = parent.textContent?.toLowerCase() || '';
    const hasPromoText = promoKeywords.some(keyword => parentText.includes(keyword));
    const inputCount = parent.querySelectorAll('input').length;
    
    // If container has promo text and only 1-2 inputs, likely a promo field
    if (hasPromoText && inputCount <= 2) {
      return true;
    }
  }
  
  return false;
}

/**
 * Find the apply button near a promo input
 */
export function findApplyButton(promoInput: HTMLInputElement): HTMLButtonElement | null {
  const parent = promoInput.closest('div, form, section');
  
  if (!parent) return null;
  
  // Try specific selectors
  for (const selector of APPLY_BUTTON_SELECTORS) {
    try {
      const button = parent.querySelector(selector) as HTMLButtonElement;
      if (button) return button;
    } catch (e) {
      // Invalid selector
    }
  }
  
  // Find any button in the same container
  const buttons = parent.querySelectorAll('button, input[type="submit"]');
  
  for (const button of buttons) {
    const text = button.textContent?.toLowerCase() || '';
    const applyKeywords = [
      'apply', 'submit', 'add', 'use', 'redeem',
      'appliquer', 'valider', 'einlösen', 'aplicar', 'usa'
    ];
    
    if (applyKeywords.some(keyword => text.includes(keyword))) {
      return button as HTMLButtonElement;
    }
  }
  
  return buttons[0] as HTMLButtonElement || null;
}

/**
 * Inject DealDrop UI near the promo input
 */
export function injectDealDropUI(
  promoInput: HTMLInputElement,
  codes: PromoCode[],
  onApply: (code: PromoCode) => Promise<boolean>
): void {
  // Create container
  const container = document.createElement('div');
  container.id = 'dealdrop-container';
  container.className = 'dealdrop-widget';
  
  container.innerHTML = `
    <div class="dealdrop-header">
      <span class="dealdrop-logo">🎯</span>
      <span class="dealdrop-title">DealDrop</span>
      <span class="dealdrop-badge">${codes.length} codes</span>
      <button class="dealdrop-toggle">▼</button>
    </div>
    <div class="dealdrop-body">
      <div class="dealdrop-codes">
        ${codes.slice(0, 5).map(code => `
          <div class="dealdrop-code" data-code-id="${code.id}">
            <div class="dealdrop-code-info">
              <span class="dealdrop-code-value">${code.code}</span>
              <span class="dealdrop-code-discount">
                ${code.discountValue}${code.discountType === 'PERCENTAGE' ? '%' : '€'} off
              </span>
              ${code.successRate ? `<span class="dealdrop-code-rate">${Math.round(code.successRate * 100)}% success</span>` : ''}
            </div>
            <button class="dealdrop-apply-btn">Apply</button>
          </div>
        `).join('')}
      </div>
      <div class="dealdrop-footer">
        <a href="https://thriftshop.me" target="_blank">Powered by ThriftShop 🎫</a>
      </div>
    </div>
  `;
  
  // Insert after promo input
  promoInput.parentElement?.insertBefore(container, promoInput.nextSibling);
  
  // Add event listeners
  const toggle = container.querySelector('.dealdrop-toggle');
  const body = container.querySelector('.dealdrop-body');
  
  toggle?.addEventListener('click', () => {
    body?.classList.toggle('collapsed');
    toggle.textContent = body?.classList.contains('collapsed') ? '▶' : '▼';
  });
  
  // Apply button handlers
  container.querySelectorAll('.dealdrop-apply-btn').forEach((btn, index) => {
    btn.addEventListener('click', async () => {
      const code = codes[index];
      btn.textContent = '...';
      btn.setAttribute('disabled', 'true');
      
      const success = await onApply(code);
      
      if (success) {
        btn.textContent = '✓';
        btn.classList.add('success');
      } else {
        btn.textContent = '✗';
        btn.classList.add('failed');
        setTimeout(() => {
          btn.textContent = 'Apply';
          btn.removeAttribute('disabled');
          btn.classList.remove('failed');
        }, 2000);
      }
    });
  });
}

