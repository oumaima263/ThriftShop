/**
 * ThriftShop Popup Script
 * 
 * Handles the extension popup UI:
 * - Shows available coupons for current site
 * - Displays user stats
 * - Allows manual coupon application
 */

const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

// Elements
const statusEl = document.getElementById('status');
const couponsEl = document.getElementById('coupons');
const totalSavedEl = document.getElementById('totalSaved');
const codesUsedEl = document.getElementById('codesUsed');

// State
let currentTab = null;
let coupons = [];

/**
 * Initialize popup
 */
async function init() {
  try {
    // Get current tab
    const tabs = await browserAPI.tabs.query({ active: true, currentWindow: true });
    currentTab = tabs[0];

    if (!currentTab || !currentTab.url) {
      showError('Impossible de détecter la page');
      return;
    }

    // Extract domain
    const url = new URL(currentTab.url);
    const domain = url.hostname.replace('www.', '');

    updateStatus('searching', `Recherche sur ${domain}...`);

    // Request coupons from background
    const response = await browserAPI.runtime.sendMessage({
      type: 'GET_COUPONS',
      domain: domain,
      url: currentTab.url
    });

    if (response && response.coupons && response.coupons.length > 0) {
      coupons = response.coupons;
      updateStatus('found', `${coupons.length} code${coupons.length > 1 ? 's' : ''} trouvé${coupons.length > 1 ? 's' : ''}`);
      renderCoupons(coupons);
    } else {
      updateStatus('empty', 'Aucun code disponible');
      showEmpty();
    }

    // Load stats
    loadStats();

  } catch (error) {
    console.error('Popup error:', error);
    showError('Erreur de chargement');
  }
}

/**
 * Update status display
 */
function updateStatus(state, message) {
  const icons = {
    searching: '🔍',
    found: '🎫',
    empty: '😔',
    error: '❌'
  };

  const titles = {
    searching: 'Recherche en cours',
    found: 'Codes disponibles',
    empty: 'Pas de chance',
    error: 'Erreur'
  };

  statusEl.innerHTML = `
    <span class="status-icon">${icons[state]}</span>
    <div class="status-text">
      <div class="status-title">${titles[state]}</div>
      <div class="status-subtitle">${message}</div>
    </div>
  `;
}

/**
 * Render coupons list
 */
function renderCoupons(coupons) {
  couponsEl.innerHTML = `
    <div class="section-title">Choisissez un code</div>
    ${coupons.map((coupon, index) => `
      <div class="coupon-item" data-index="${index}">
        <div class="coupon-header">
          <span class="coupon-code">${coupon.code}</span>
          <span class="coupon-success">${Math.round((coupon.successRate || 0.9) * 100)}% succès</span>
        </div>
        <div class="coupon-discount">${formatDiscount(coupon)}</div>
        ${coupon.description ? `<div class="coupon-description">${coupon.description}</div>` : ''}
      </div>
    `).join('')}
  `;

  // Add click handlers
  document.querySelectorAll('.coupon-item').forEach(item => {
    item.addEventListener('click', () => {
      const index = parseInt(item.dataset.index);
      applyCoupon(coupons[index]);
    });
  });
}

/**
 * Show empty state
 */
function showEmpty() {
  couponsEl.innerHTML = `
    <div class="empty">
      <div class="empty-icon">📭</div>
      <div>Aucun code promo disponible pour ce site.</div>
      <div style="margin-top: 8px; font-size: 12px;">
        Visitez une boutique pour trouver des réductions!
      </div>
    </div>
  `;
}

/**
 * Show error state
 */
function showError(message) {
  updateStatus('error', message);
  couponsEl.innerHTML = `
    <div class="empty">
      <div class="empty-icon">⚠️</div>
      <div>${message}</div>
    </div>
  `;
}

/**
 * Apply coupon to current page
 */
async function applyCoupon(coupon) {
  try {
    // Execute script in current tab to fill the coupon
    await browserAPI.scripting.executeScript({
      target: { tabId: currentTab.id },
      func: (code) => {
        // Find coupon input
        const inputs = document.querySelectorAll('input[data-thriftshop-processed="true"]');
        if (inputs.length > 0) {
          const input = inputs[0];
          
          // Fill using native setter
          const nativeSetter = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype, 'value'
          ).set;
          nativeSetter.call(input, code);
          
          // Dispatch events
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          
          return true;
        }
        return false;
      },
      args: [coupon.code]
    });

    // Show success feedback
    showSuccess(`Code ${coupon.code} appliqué!`);

    // Close popup after delay
    setTimeout(() => window.close(), 1500);

  } catch (error) {
    console.error('Apply error:', error);
    // Fallback: copy to clipboard
    await navigator.clipboard.writeText(coupon.code);
    showSuccess(`Code copié: ${coupon.code}`);
  }
}

/**
 * Show success message
 */
function showSuccess(message) {
  statusEl.innerHTML = `
    <span class="status-icon">✅</span>
    <div class="status-text">
      <div class="status-title">Succès!</div>
      <div class="status-subtitle">${message}</div>
    </div>
  `;
}

/**
 * Load user stats from storage
 */
async function loadStats() {
  try {
    const data = await browserAPI.storage.local.get(['totalSaved', 'codesUsed']);
    totalSavedEl.textContent = `${data.totalSaved || 0}€`;
    codesUsedEl.textContent = data.codesUsed || 0;
  } catch (error) {
    console.error('Stats error:', error);
  }
}

/**
 * Format discount for display
 */
function formatDiscount(coupon) {
  switch (coupon.discountType) {
    case 'PERCENTAGE':
      return `${coupon.discountValue}% de réduction`;
    case 'FIXED_AMOUNT':
      return `${coupon.discountValue}€ de réduction`;
    case 'FREE_SHIPPING':
      return 'Livraison gratuite';
    default:
      return coupon.description || '';
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
























