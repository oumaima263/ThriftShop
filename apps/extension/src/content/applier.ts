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
    
    // Success indicators
    const successPatterns = [
      'code applied',
      'discount applied',
      'coupon applied',
      'promo applied',
      'code accepté',
      'réduction appliquée',
      'gutschein eingelöst',
      'código aplicado',
      'codice applicato',
      'korting toegepast',
      'saved',
      'économisé',
      'gespart',
      'ahorrado',
    ];
    
    // Failure indicators
    const failurePatterns = [
      'invalid code',
      'expired code',
      'code not valid',
      'code incorrect',
      'code expiré',
      'ungültiger code',
      'código inválido',
      'codice non valido',
      'ongeldige code',
      'not applicable',
      'minimum purchase',
      'does not apply',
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



