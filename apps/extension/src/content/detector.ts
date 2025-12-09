/**
 * DealDrop - Promo Code Input Detector
 * Finds promo code input fields on checkout pages
 */

import type { PromoCode } from '@dealdrop/shared';

// Common selectors for promo code inputs across e-commerce sites
const PROMO_INPUT_SELECTORS = [
  // ============================================
  // Generic patterns (name attribute)
  // ============================================
  'input[name*="promo"]',
  'input[name*="coupon"]',
  'input[name*="discount"]',
  'input[name*="voucher"]',
  'input[name*="gift"]',
  'input[name*="code"]',
  'input[name*="offer"]',
  'input[name*="redeem"]',
  'input[name*="promotion"]',
  'input[name*="savings"]',
  'input[name*="reward"]',
  'input[name*="bonus"]',
  'input[name*="certificate"]',
  
  // ============================================
  // Generic patterns (id attribute)
  // ============================================
  'input[id*="promo"]',
  'input[id*="coupon"]',
  'input[id*="discount"]',
  'input[id*="voucher"]',
  'input[id*="giftcard"]',
  'input[id*="gift-card"]',
  'input[id*="offer"]',
  'input[id*="redeem"]',
  'input[id*="promotion"]',
  
  // ============================================
  // Generic patterns (placeholder attribute)
  // ============================================
  'input[placeholder*="promo"]',
  'input[placeholder*="coupon"]',
  'input[placeholder*="discount"]',
  'input[placeholder*="code"]',
  'input[placeholder*="voucher"]',
  'input[placeholder*="gift"]',
  'input[placeholder*="enter code"]',
  'input[placeholder*="enter promo"]',
  'input[placeholder*="enter coupon"]',
  'input[placeholder*="have a code"]',
  'input[placeholder*="got a code"]',
  'input[placeholder*="redeem"]',
  
  // ============================================
  // Generic patterns (class attribute)
  // ============================================
  'input[class*="promo"]',
  'input[class*="coupon"]',
  'input[class*="discount"]',
  'input[class*="voucher"]',
  'input[class*="giftcard"]',
  
  // ============================================
  // French patterns
  // ============================================
  'input[name*="code_promo"]',
  'input[name*="codepromo"]',
  'input[name*="code-promo"]',
  'input[placeholder*="code promo"]',
  'input[placeholder*="réduction"]',
  'input[placeholder*="reduction"]',
  'input[placeholder*="bon de réduction"]',
  'input[placeholder*="code de réduction"]',
  'input[placeholder*="entrez votre code"]',
  'input[placeholder*="votre code"]',
  'input[name*="bon_reduction"]',
  'input[name*="cheque_cadeau"]',
  'input[placeholder*="carte cadeau"]',
  
  // ============================================
  // German patterns
  // ============================================
  'input[name*="gutschein"]',
  'input[placeholder*="gutschein"]',
  'input[placeholder*="gutscheincode"]',
  'input[name*="rabatt"]',
  'input[placeholder*="rabattcode"]',
  'input[placeholder*="aktionscode"]',
  'input[name*="aktionscode"]',
  'input[placeholder*="code eingeben"]',
  'input[placeholder*="geschenkkarte"]',
  'input[name*="geschenkkarte"]',
  
  // ============================================
  // Spanish patterns
  // ============================================
  'input[name*="codigo"]',
  'input[name*="cupon"]',
  'input[placeholder*="código"]',
  'input[placeholder*="cupón"]',
  'input[placeholder*="descuento"]',
  'input[placeholder*="código promocional"]',
  'input[placeholder*="introduce tu código"]',
  'input[placeholder*="tarjeta regalo"]',
  'input[name*="codigo_descuento"]',
  
  // ============================================
  // Italian patterns
  // ============================================
  'input[name*="codice"]',
  'input[placeholder*="codice sconto"]',
  'input[placeholder*="codice promozionale"]',
  'input[placeholder*="buono sconto"]',
  'input[placeholder*="inserisci codice"]',
  'input[name*="buono"]',
  'input[placeholder*="carta regalo"]',
  
  // ============================================
  // Dutch patterns
  // ============================================
  'input[name*="korting"]',
  'input[placeholder*="kortingscode"]',
  'input[placeholder*="actiecode"]',
  'input[placeholder*="vouchercode"]',
  'input[placeholder*="cadeaukaart"]',
  'input[name*="actiecode"]',
  'input[name*="cadeaubon"]',
  
  // ============================================
  // Portuguese patterns
  // ============================================
  'input[name*="cupom"]',
  'input[placeholder*="cupom"]',
  'input[placeholder*="código de desconto"]',
  'input[placeholder*="vale desconto"]',
  'input[placeholder*="cartão presente"]',
  'input[name*="codigo_desconto"]',
  
  // ============================================
  // Polish patterns
  // ============================================
  'input[name*="kupon"]',
  'input[placeholder*="kupon"]',
  'input[placeholder*="kod rabatowy"]',
  'input[placeholder*="kod promocyjny"]',
  'input[name*="kod_rabatowy"]',
  'input[placeholder*="karta podarunkowa"]',
  
  // ============================================
  // Swedish patterns
  // ============================================
  'input[placeholder*="rabattkod"]',
  'input[placeholder*="kampanjkod"]',
  'input[name*="rabattkod"]',
  'input[placeholder*="presentkort"]',
  
  // ============================================
  // Danish patterns
  // ============================================
  'input[placeholder*="rabatkode"]',
  'input[placeholder*="kampagnekode"]',
  'input[name*="rabatkode"]',
  'input[placeholder*="gavekort"]',
  
  // ============================================
  // Norwegian patterns
  // ============================================
  'input[placeholder*="rabattkode"]',
  'input[placeholder*="kampanjekode"]',
  'input[name*="kampanjekode"]',
  'input[placeholder*="gavekort"]',
  
  // ============================================
  // Finnish patterns
  // ============================================
  'input[placeholder*="alennuskoodi"]',
  'input[placeholder*="tarjouskoodi"]',
  'input[name*="alennuskoodi"]',
  'input[placeholder*="lahjakortti"]',
  
  // ============================================
  // Czech patterns
  // ============================================
  'input[placeholder*="slevový kód"]',
  'input[placeholder*="kupón"]',
  'input[name*="slevovy_kod"]',
  'input[placeholder*="dárková karta"]',
  
  // ============================================
  // Hungarian patterns
  // ============================================
  'input[placeholder*="kuponkód"]',
  'input[placeholder*="kedvezménykód"]',
  'input[name*="kuponkod"]',
  'input[placeholder*="ajándékkártya"]',
  
  // ============================================
  // Romanian patterns
  // ============================================
  'input[placeholder*="cod promoțional"]',
  'input[placeholder*="cod reducere"]',
  'input[placeholder*="cupon"]',
  'input[name*="cod_reducere"]',
  
  // ============================================
  // Greek patterns
  // ============================================
  'input[placeholder*="κωδικός"]',
  'input[placeholder*="κουπόνι"]',
  'input[placeholder*="έκπτωση"]',
  
  // ============================================
  // Data attributes (framework-specific)
  // ============================================
  'input[data-testid*="promo"]',
  'input[data-testid*="coupon"]',
  'input[data-testid*="discount"]',
  'input[data-testid*="voucher"]',
  'input[data-cy*="promo"]',
  'input[data-cy*="coupon"]',
  'input[data-qa*="promo"]',
  'input[data-qa*="coupon"]',
  'input[aria-label*="promo"]',
  'input[aria-label*="coupon"]',
  'input[aria-label*="discount"]',
  'input[aria-label*="code"]',
  
  // ============================================
  // Popular e-commerce platforms
  // ============================================
  // Shopify
  '#checkout_reduction_code',
  'input[name="checkout[reduction_code]"]',
  '#discount-code',
  'input.field__input[name*="discount"]',
  
  // WooCommerce
  '#coupon_code',
  'input[name="coupon_code"]',
  '.woocommerce-form-coupon input',
  
  // Magento
  '#coupon_code',
  '#discount-coupon-form input',
  'input[name="coupon_code"]',
  
  // PrestaShop
  'input[name="discount_name"]',
  '#discount_name',
  
  // BigCommerce
  'input[name="couponcode"]',
  '#couponcode',
  
  // Squarespace
  'input[data-test="discount-input"]',
  
  // Wix
  'input[data-hook*="coupon"]',
  'input[data-hook*="promo"]',
];

// Common selectors for the apply button
const APPLY_BUTTON_SELECTORS = [
  // Generic
  'button[type="submit"]',
  'button[class*="apply"]',
  'button[class*="submit"]',
  'button[class*="redeem"]',
  'button[class*="coupon"]',
  'button[class*="promo"]',
  'button[id*="apply"]',
  'button[id*="redeem"]',
  'input[type="submit"]',
  '[class*="apply-btn"]',
  '[class*="promo-btn"]',
  '[class*="coupon-btn"]',
  '[class*="discount-btn"]',
  
  // Data attributes
  'button[data-testid*="apply"]',
  'button[data-testid*="redeem"]',
  'button[data-action*="apply"]',
  
  // Shopify
  'button[name="checkout[submit]"]',
  '.field__input-btn',
  
  // WooCommerce
  'button[name="apply_coupon"]',
  '.woocommerce-form-coupon button',
  
  // Magento
  '#discount-coupon-form button',
  'button.action.apply',
];

// Keywords to identify apply buttons by text content
const APPLY_BUTTON_KEYWORDS = [
  // English
  'apply', 'submit', 'add', 'use', 'redeem', 'activate', 'validate', 'ok', 'go',
  // French
  'appliquer', 'valider', 'utiliser', 'ajouter', 'ok',
  // German
  'einlösen', 'anwenden', 'bestätigen', 'aktivieren',
  // Spanish
  'aplicar', 'canjear', 'validar', 'usar', 'añadir',
  // Italian
  'applica', 'usa', 'riscatta', 'conferma', 'aggiungi',
  // Dutch
  'toepassen', 'inwisselen', 'gebruiken', 'toevoegen',
  // Portuguese
  'aplicar', 'usar', 'resgatar', 'validar',
  // Polish
  'zastosuj', 'użyj', 'dodaj', 'aktywuj',
  // Swedish
  'använd', 'lägg till', 'aktivera',
  // Danish
  'anvend', 'tilføj', 'indløs',
  // Norwegian
  'bruk', 'legg til', 'løs inn',
  // Finnish
  'käytä', 'lisää', 'lunasta',
  // Czech
  'použít', 'přidat', 'aktivovat',
  // Hungarian
  'alkalmaz', 'hozzáad', 'beváltás',
  // Romanian
  'aplică', 'folosește', 'adaugă',
  // Greek
  'εφαρμογή', 'προσθήκη', 'χρήση',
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
    // English
    'promo', 'coupon', 'discount', 'voucher', 'code', 'gift', 'offer', 
    'redeem', 'promotion', 'savings', 'reward', 'bonus', 'certificate',
    // French
    'réduction', 'reduction', 'bon', 'cadeau', 'offre',
    // German
    'gutschein', 'rabatt', 'aktionscode', 'geschenk',
    // Spanish
    'código', 'cupón', 'descuento', 'oferta', 'regalo',
    // Italian
    'codice', 'sconto', 'buono', 'offerta', 'regalo',
    // Dutch
    'korting', 'actiecode', 'cadeaubon', 'aanbieding',
    // Portuguese
    'cupom', 'desconto', 'vale', 'oferta', 'presente',
    // Polish
    'kupon', 'rabat', 'zniżka', 'promocja',
    // Swedish
    'rabattkod', 'kampanjkod', 'presentkort', 'erbjudande',
    // Danish
    'rabatkode', 'gavekort', 'tilbud',
    // Norwegian
    'rabattkode', 'kampanjekode', 'gavekort',
    // Finnish
    'alennuskoodi', 'tarjouskoodi', 'lahjakortti',
    // Czech
    'sleva', 'kupón', 'dárek',
    // Hungarian
    'kupon', 'kedvezmény', 'ajándék',
    // Romanian
    'reducere', 'cupon', 'cadou',
    // Greek
    'κωδικός', 'κουπόνι', 'έκπτωση', 'δώρο',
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
    
    if (APPLY_BUTTON_KEYWORDS.some(keyword => text.includes(keyword))) {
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
        <a href="https://thriftshop.me" target="_blank" rel="noopener noreferrer">Powered by ThriftShop 🎫</a>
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

