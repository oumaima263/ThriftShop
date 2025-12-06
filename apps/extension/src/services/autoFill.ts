/**
 * Auto-Fill Service
 * 
 * Automatically fills promo codes when user comes from ThriftShop
 * 
 * Flow:
 * 1. User clicks "Shop Now" on thriftshop.me
 * 2. We store the code in extension storage
 * 3. User lands on merchant site
 * 4. Extension detects promo field and auto-fills the code
 */

import { detectPromoCodeInput, findApplyButton } from '../content/detector';

interface PendingCode {
  code: string;
  merchant: string;
  timestamp: number;
  applied: boolean;
}

/**
 * Escape HTML special characters to prevent XSS
 */
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
const PENDING_CODE_KEY = 'thriftshop_pending_code';
const CODE_EXPIRY_MS = 30 * 60 * 1000; // 30 minutes

/**
 * Store a code to be auto-filled on the next page
 */
export async function storePendingCode(code: string, merchant: string): Promise<void> {
  const pendingCode: PendingCode = {
    code,
    merchant,
    timestamp: Date.now(),
    applied: false,
  };
  
  await chrome.storage.local.set({ [PENDING_CODE_KEY]: pendingCode });
  console.log('💾 Stored pending code:', code, 'for', merchant);
}

/**
 * Get pending code if exists and not expired
 */
export async function getPendingCode(): Promise<PendingCode | null> {
  const result = await chrome.storage.local.get(PENDING_CODE_KEY);
  const pendingCode = result[PENDING_CODE_KEY] as PendingCode | undefined;
  
  if (!pendingCode) return null;
  
  // Check if expired
  if (Date.now() - pendingCode.timestamp > CODE_EXPIRY_MS) {
    await clearPendingCode();
    return null;
  }
  
  // Check if already applied
  if (pendingCode.applied) {
    return null;
  }
  
  return pendingCode;
}

/**
 * Clear pending code
 */
export async function clearPendingCode(): Promise<void> {
  await chrome.storage.local.remove(PENDING_CODE_KEY);
}

/**
 * Mark code as applied
 */
export async function markCodeAsApplied(): Promise<void> {
  const result = await chrome.storage.local.get(PENDING_CODE_KEY);
  const pendingCode = result[PENDING_CODE_KEY] as PendingCode | undefined;
  
  if (pendingCode) {
    pendingCode.applied = true;
    await chrome.storage.local.set({ [PENDING_CODE_KEY]: pendingCode });
  }
}

/**
 * Check if current site matches the pending code's merchant
 */
function isMerchantMatch(pendingMerchant: string): boolean {
  const currentHost = window.location.hostname.replace('www.', '');
  const merchantHost = pendingMerchant.replace('www.', '');
  
  return currentHost.includes(merchantHost) || merchantHost.includes(currentHost);
}

/**
 * Try to auto-fill the promo code
 */
export async function tryAutoFill(): Promise<boolean> {
  const pendingCode = await getPendingCode();
  
  if (!pendingCode) {
    return false;
  }
  
  // Check if we're on the right merchant
  if (!isMerchantMatch(pendingCode.merchant)) {
    console.log('🚫 Not on matching merchant site');
    return false;
  }
  
  console.log('🎯 Attempting auto-fill for:', pendingCode.code);
  
  // Wait a bit for page to fully load
  await sleep(1000);
  
  // Try to find and fill promo input
  const success = await attemptFill(pendingCode.code);
  
  if (success) {
    await markCodeAsApplied();
    showAutoFillNotification(pendingCode.code);
    return true;
  }
  
  // Retry a few times (page might still be loading)
  for (let i = 0; i < 5; i++) {
    await sleep(2000);
    const retrySuccess = await attemptFill(pendingCode.code);
    if (retrySuccess) {
      await markCodeAsApplied();
      showAutoFillNotification(pendingCode.code);
      return true;
    }
  }
  
  // Couldn't auto-fill, show manual notification
  showManualFillNotification(pendingCode.code);
  await markCodeAsApplied();
  
  return false;
}

/**
 * Attempt to fill the promo input
 */
async function attemptFill(code: string): Promise<boolean> {
  const promoInput = detectPromoCodeInput();
  
  if (!promoInput) {
    console.log('❌ No promo input found');
    return false;
  }
  
  console.log('✅ Found promo input, filling...');
  
  // Fill the input
  promoInput.value = code;
  
  // Trigger input events (for React/Vue/etc.)
  promoInput.dispatchEvent(new Event('input', { bubbles: true }));
  promoInput.dispatchEvent(new Event('change', { bubbles: true }));
  promoInput.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
  
  // Focus the input
  promoInput.focus();
  
  // Try to click the apply button
  await sleep(500);
  const applyButton = findApplyButton(promoInput);
  
  if (applyButton) {
    console.log('🔘 Clicking apply button...');
    applyButton.click();
  }
  
  return true;
}

/**
 * Show notification that code was auto-filled
 */
function showAutoFillNotification(code: string): void {
  const notification = document.createElement('div');
  notification.id = 'thriftshop-autofill-notification';
  notification.innerHTML = `
    <style>
      #thriftshop-autofill-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(139, 92, 246, 0.4);
        z-index: 999999;
        font-family: system-ui, -apple-system, sans-serif;
        animation: slideIn 0.3s ease-out;
        max-width: 320px;
      }
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      #thriftshop-autofill-notification .header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
      }
      #thriftshop-autofill-notification .logo {
        font-size: 24px;
      }
      #thriftshop-autofill-notification .title {
        font-weight: bold;
        font-size: 14px;
      }
      #thriftshop-autofill-notification .message {
        font-size: 13px;
        opacity: 0.9;
      }
      #thriftshop-autofill-notification .code {
        background: rgba(255,255,255,0.2);
        padding: 4px 8px;
        border-radius: 4px;
        font-family: monospace;
        font-weight: bold;
      }
      #thriftshop-autofill-notification .close {
        position: absolute;
        top: 8px;
        right: 8px;
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        font-size: 18px;
        opacity: 0.7;
      }
      #thriftshop-autofill-notification .close:hover {
        opacity: 1;
      }
    </style>
    <button class="close" onclick="this.parentElement.remove()">×</button>
    <div class="header">
      <span class="logo">🎫</span>
      <span class="title">ThriftShop</span>
    </div>
    <div class="message">
      ✅ Code <span class="code">${escapeHtml(code)}</span> appliqué automatiquement!
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Auto-dismiss after 5 seconds
  setTimeout(() => {
    notification.style.animation = 'slideIn 0.3s ease-out reverse';
    setTimeout(() => notification.remove(), 300);
  }, 5000);
}

/**
 * Show notification with code to copy manually
 */
function showManualFillNotification(code: string): void {
  const notification = document.createElement('div');
  notification.id = 'thriftshop-manual-notification';
  notification.innerHTML = `
    <style>
      #thriftshop-manual-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #1F2937;
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        border: 2px solid #8B5CF6;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        z-index: 999999;
        font-family: system-ui, -apple-system, sans-serif;
        animation: slideIn 0.3s ease-out;
        max-width: 320px;
      }
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      #thriftshop-manual-notification .header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
      }
      #thriftshop-manual-notification .logo {
        font-size: 24px;
      }
      #thriftshop-manual-notification .title {
        font-weight: bold;
        font-size: 14px;
        color: #8B5CF6;
      }
      #thriftshop-manual-notification .code-box {
        background: #374151;
        padding: 12px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
      }
      #thriftshop-manual-notification .code {
        font-family: monospace;
        font-size: 18px;
        font-weight: bold;
        color: #8B5CF6;
      }
      #thriftshop-manual-notification .copy-btn {
        background: #8B5CF6;
        color: white;
        border: none;
        padding: 8px 12px;
        border-radius: 6px;
        cursor: pointer;
        font-weight: bold;
        font-size: 12px;
      }
      #thriftshop-manual-notification .copy-btn:hover {
        background: #7C3AED;
      }
      #thriftshop-manual-notification .message {
        font-size: 12px;
        color: #9CA3AF;
      }
      #thriftshop-manual-notification .close {
        position: absolute;
        top: 8px;
        right: 8px;
        background: none;
        border: none;
        color: #6B7280;
        cursor: pointer;
        font-size: 18px;
      }
      #thriftshop-manual-notification .close:hover {
        color: white;
      }
    </style>
    <button class="close" onclick="this.parentElement.remove()">×</button>
    <div class="header">
      <span class="logo">🎫</span>
      <span class="title">ThriftShop</span>
    </div>
    <div class="code-box">
      <span class="code" id="thriftshop-code-value"></span>
      <button class="copy-btn" id="thriftshop-copy-btn">
        Copier
      </button>
    </div>
    <div class="message">
      Collez ce code dans le champ "Code promo" au moment du paiement.
    </div>
  `;
  
  document.body.appendChild(notification);

  // Safely set the code text content (prevents XSS)
  const codeValue = document.getElementById('thriftshop-code-value');
  if (codeValue) {
    codeValue.textContent = code;
  }

  // Safely set up copy button
  const copyBtn = document.getElementById('thriftshop-copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(code);
      copyBtn.textContent = 'Copié!';
    });
  }

  // Auto-dismiss after 30 seconds
  setTimeout(() => {
    notification.style.animation = 'slideIn 0.3s ease-out reverse';
    setTimeout(() => notification.remove(), 300);
  }, 30000);
}

/**
 * Helper sleep function
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Initialize auto-fill on page load
 */
export function initAutoFill(): void {
  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => tryAutoFill());
  } else {
    tryAutoFill();
  }
  
  // Also try when URL changes (for SPAs)
  let lastUrl = location.href;
  new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      tryAutoFill();
    }
  }).observe(document.body, { childList: true, subtree: true });
}

export default {
  storePendingCode,
  getPendingCode,
  clearPendingCode,
  tryAutoFill,
  initAutoFill,
};

