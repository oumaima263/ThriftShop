/**
 * DealDrop - Promo Code Applier
 * Handles filling in promo codes and triggering form submission
 */

import { findApplyButton } from './detector';

export class PromoCodeApplier {
  private input: HTMLInputElement;
  private applyButton: HTMLButtonElement | null;
  
  constructor(input: HTMLInputElement) {
    this.input = input;
    this.applyButton = findApplyButton(input);
  }
  
  /**
   * Apply a promo code to the input field
   */
  async applyCode(code: string): Promise<boolean> {
    try {
      // Clear existing value
      this.clearInput();
      
      // Type the code (simulating user input)
      await this.typeCode(code);
      
      // Submit the code
      const submitted = await this.submitCode();
      
      if (!submitted) {
        return false;
      }
      
      // Wait for response
      await this.waitForResponse();
      
      // Check if code was accepted
      return this.checkSuccess();
    } catch (error) {
      console.error('Failed to apply code:', error);
      return false;
    }
  }
  
  /**
   * Clear the input field
   */
  private clearInput(): void {
    this.input.value = '';
    this.input.dispatchEvent(new Event('input', { bubbles: true }));
    this.input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  
  /**
   * Type code character by character (more natural)
   */
  private async typeCode(code: string): Promise<void> {
    this.input.focus();
    
    // Set value directly (faster)
    this.input.value = code;
    
    // Dispatch events to trigger React/Vue/Angular handlers
    this.input.dispatchEvent(new Event('input', { bubbles: true }));
    this.input.dispatchEvent(new Event('change', { bubbles: true }));
    this.input.dispatchEvent(new KeyboardEvent('keyup', { key: code.slice(-1), bubbles: true }));
    
    // Small delay for frameworks to process
    await this.sleep(100);
  }
  
  /**
   * Submit the promo code
   */
  private async submitCode(): Promise<boolean> {
    // Try clicking apply button
    if (this.applyButton) {
      this.applyButton.click();
      return true;
    }
    
    // Try submitting the form
    const form = this.input.closest('form');
    if (form) {
      // Create and dispatch submit event
      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
      form.dispatchEvent(submitEvent);
      
      if (!submitEvent.defaultPrevented) {
        form.submit();
      }
      return true;
    }
    
    // Try pressing Enter
    this.input.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Enter',
      code: 'Enter',
      keyCode: 13,
      which: 13,
      bubbles: true,
    }));
    
    return true;
  }
  
  /**
   * Wait for the page to respond to the code submission
   */
  private async waitForResponse(): Promise<void> {
    // Wait for potential AJAX request
    await this.sleep(1500);
    
    // Also wait for any loading indicators to disappear
    const loadingSelectors = [
      '[class*="loading"]',
      '[class*="spinner"]',
      '[class*="processing"]',
    ];
    
    for (const selector of loadingSelectors) {
      const loading = document.querySelector(selector);
      if (loading) {
        await this.waitForElementToDisappear(loading as HTMLElement, 5000);
      }
    }
  }
  
  /**
   * Check if the code was successfully applied
   */
  private checkSuccess(): boolean {
    const pageText = document.body.innerText.toLowerCase();
    
    // Success indicators (multi-language)
    const successPatterns = [
      // English
      'code applied', 'discount applied', 'coupon applied', 'promo applied',
      'successfully applied', 'code accepted', 'voucher applied', 'savings applied',
      'you saved', 'discount added', 'promotion applied', 'code redeemed',
      // French
      'code accepté', 'réduction appliquée', 'code appliqué', 'coupon appliqué',
      'économisé', 'remise appliquée', 'bon appliqué', 'code validé',
      // German
      'gutschein eingelöst', 'code eingelöst', 'rabatt angewendet', 'gespart',
      'code akzeptiert', 'erfolgreich eingelöst', 'rabattcode aktiviert',
      // Spanish
      'código aplicado', 'cupón aplicado', 'descuento aplicado', 'ahorrado',
      'código aceptado', 'promoción aplicada', 'código canjeado',
      // Italian
      'codice applicato', 'sconto applicato', 'buono applicato', 'risparmiato',
      'codice accettato', 'promozione applicata', 'coupon applicato',
      // Dutch
      'korting toegepast', 'code toegepast', 'bespaard', 'voucher toegepast',
      'kortingscode geaccepteerd', 'actie toegepast',
      // Portuguese
      'cupom aplicado', 'código aplicado', 'desconto aplicado', 'economizou',
      'código aceito', 'promoção aplicada', 'vale aplicado',
      // Polish
      'kod zastosowany', 'rabat naliczony', 'kupon zastosowany', 'zaoszczędzono',
      // Swedish
      'kod tillämpad', 'rabatt tillämpad', 'sparat', 'kampanjkod aktiverad',
      // Danish
      'kode anvendt', 'rabat tilføjet', 'sparet', 'rabatkode aktiveret',
      // Norwegian
      'kode brukt', 'rabatt lagt til', 'spart', 'kampanjekode aktivert',
      // Finnish
      'koodi käytetty', 'alennus lisätty', 'säästit', 'tarjouskoodi aktivoitu',
      // Czech
      'kód použit', 'sleva uplatněna', 'ušetřeno', 'kupón aktivován',
      // Hungarian
      'kód alkalmazva', 'kedvezmény hozzáadva', 'megtakarítás', 'kupon aktiválva',
      // Romanian
      'cod aplicat', 'reducere aplicată', 'economisit', 'cupon activat',
      // Greek
      'κωδικός εφαρμόστηκε', 'έκπτωση προστέθηκε', 'εξοικονομήσατε',
    ];
    
    // Failure indicators (multi-language)
    const failurePatterns = [
      // English
      'invalid code', 'expired code', 'code not valid', 'incorrect code',
      'not applicable', 'minimum purchase', 'does not apply', 'code not found',
      'already used', 'cannot be applied', 'not eligible', 'invalid coupon',
      'expired coupon', 'code has expired', 'promo code invalid',
      // French
      'code incorrect', 'code expiré', 'code invalide', 'code non valide',
      'achat minimum', 'ne s\'applique pas', 'code introuvable', 'déjà utilisé',
      // German
      'ungültiger code', 'code abgelaufen', 'code nicht gültig', 'mindestbestellwert',
      'nicht anwendbar', 'bereits verwendet', 'code nicht gefunden',
      // Spanish
      'código inválido', 'código expirado', 'código incorrecto', 'compra mínima',
      'no aplicable', 'ya utilizado', 'código no encontrado', 'cupón inválido',
      // Italian
      'codice non valido', 'codice scaduto', 'codice errato', 'acquisto minimo',
      'non applicabile', 'già utilizzato', 'codice non trovato',
      // Dutch
      'ongeldige code', 'code verlopen', 'code niet geldig', 'minimale bestelling',
      'niet van toepassing', 'al gebruikt', 'code niet gevonden',
      // Portuguese
      'código inválido', 'código expirado', 'código incorreto', 'compra mínima',
      'não aplicável', 'já utilizado', 'código não encontrado',
      // Polish
      'nieprawidłowy kod', 'kod wygasł', 'minimalne zamówienie', 'już użyty',
      // Swedish
      'ogiltig kod', 'koden har gått ut', 'minsta köp', 'redan använd',
      // Danish
      'ugyldig kode', 'koden er udløbet', 'minimumskøb', 'allerede brugt',
      // Norwegian
      'ugyldig kode', 'koden har utløpt', 'minimumskjøp', 'allerede brukt',
      // Finnish
      'virheellinen koodi', 'koodi vanhentunut', 'minimitilaus', 'jo käytetty',
      // Czech
      'neplatný kód', 'kód vypršel', 'minimální objednávka', 'již použito',
      // Hungarian
      'érvénytelen kód', 'lejárt kód', 'minimum rendelés', 'már felhasználva',
      // Romanian
      'cod invalid', 'cod expirat', 'comandă minimă', 'deja utilizat',
      // Greek
      'μη έγκυρος κωδικός', 'ο κωδικός έληξε', 'ελάχιστη αγορά', 'ήδη χρησιμοποιημένος',
    ];
    
    // Check for failure first (more specific)
    if (failurePatterns.some(pattern => pageText.includes(pattern))) {
      return false;
    }
    
    // Check for success
    if (successPatterns.some(pattern => pageText.includes(pattern))) {
      return true;
    }
    
    // Check if discount line appeared
    const discountSelectors = [
      '[class*="discount"]',
      '[class*="savings"]',
      '[class*="promo-applied"]',
      '[class*="coupon-applied"]',
    ];
    
    for (const selector of discountSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent?.match(/[-−][\d,.]+/)) {
        return true;
      }
    }
    
    // Check if input still has value (some sites clear on failure)
    if (this.input.value === '') {
      return false;
    }
    
    // Default to uncertain - could check for error messages
    return true;
  }
  
  /**
   * Wait for an element to disappear from the DOM
   */
  private async waitForElementToDisappear(element: HTMLElement, timeout: number): Promise<void> {
    const start = Date.now();
    
    while (Date.now() - start < timeout) {
      if (!document.contains(element) || element.offsetParent === null) {
        return;
      }
      await this.sleep(100);
    }
  }
  
  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}



