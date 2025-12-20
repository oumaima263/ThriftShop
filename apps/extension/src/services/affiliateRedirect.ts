/**
 * Affiliate Redirect Service
 * 
 * CRUCIAL: This is how we make money!
 * 
 * When a user applies a code, we:
 * 1. Open a new tab with our affiliate link
 * 2. This sets the affiliate cookie on the merchant's site
 * 3. User is redirected back to their cart
 * 4. When they complete purchase, we earn commission!
 * 
 * The user still gets their discount, AND we get our commission.
 * Win-win!
 */

import { API_BASE_URL } from '../config';

interface AffiliateLink {
  affiliateUrl: string;
  isAffiliate: boolean;
  disclosure: string;
  shortCode: string;
}

interface MerchantAffiliateInfo {
  merchantId: string;
  merchantName: string;
  hasAffiliateProgram: boolean;
  network?: string;
  commission?: string;
}

// Cache affiliate links to avoid repeated API calls
const affiliateLinkCache = new Map<string, AffiliateLink>();

/**
 * Get affiliate link for current merchant
 */
export async function getAffiliateLink(
  merchantDomain: string,
  codeId?: string
): Promise<AffiliateLink | null> {
  const cacheKey = `${merchantDomain}:${codeId || 'default'}`;
  
  // Check cache first
  if (affiliateLinkCache.has(cacheKey)) {
    return affiliateLinkCache.get(cacheKey)!;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/affiliate/link`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        merchantDomain,
        codeId,
        originalUrl: window.location.href,
        platform: 'EXTENSION',
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data: AffiliateLink = await response.json();
    
    // Cache for 1 hour
    affiliateLinkCache.set(cacheKey, data);
    setTimeout(() => affiliateLinkCache.delete(cacheKey), 3600000);

    return data;
  } catch (error) {
    console.error('Error getting affiliate link:', error);
    return null;
  }
}

/**
 * Redirect through affiliate link before applying code
 * 
 * Strategy:
 * 1. Open affiliate link in hidden iframe (sets cookie)
 * 2. Or redirect briefly then back (more reliable but visible)
 */
export async function performAffiliateRedirect(
  merchantDomain: string,
  codeId?: string
): Promise<boolean> {
  const affiliateLink = await getAffiliateLink(merchantDomain, codeId);
  
  if (!affiliateLink || !affiliateLink.isAffiliate) {
    // No affiliate program, proceed without redirect
    return true;
  }

  console.log('💰 Performing affiliate redirect:', affiliateLink.affiliateUrl);

  // Method 1: Hidden iframe (silent, may not work on all sites)
  const success = await tryIframeRedirect(affiliateLink.affiliateUrl);
  
  if (success) {
    // Track the click
    await trackAffiliateClick(affiliateLink.shortCode);
    return true;
  }

  // Method 2: Visible redirect (always works, user sees brief redirect)
  return tryVisibleRedirect(affiliateLink.affiliateUrl);
}

/**
 * Try to set affiliate cookie via hidden iframe
 */
async function tryIframeRedirect(affiliateUrl: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;';
      iframe.src = affiliateUrl;
      
      let loaded = false;
      
      iframe.onload = () => {
        loaded = true;
        // Wait a bit for cookie to be set
        setTimeout(() => {
          iframe.remove();
          resolve(true);
        }, 500);
      };
      
      iframe.onerror = () => {
        iframe.remove();
        resolve(false);
      };
      
      document.body.appendChild(iframe);
      
      // Timeout after 3 seconds
      setTimeout(() => {
        if (!loaded) {
          iframe.remove();
          resolve(false);
        }
      }, 3000);
    } catch (error) {
      resolve(false);
    }
  });
}

/**
 * Perform visible redirect (fallback method)
 * Opens affiliate link in new tab, then closes it
 */
function tryVisibleRedirect(affiliateUrl: string): Promise<boolean> {
  return new Promise((resolve) => {
    // Store current URL
    const currentUrl = window.location.href;
    
    // Open affiliate link in new tab
    const newTab = window.open(affiliateUrl, '_blank');
    
    if (newTab) {
      // Close the tab after cookie is set (1-2 seconds)
      setTimeout(() => {
        try {
          newTab.close();
        } catch (e) {
          // Can't close, user will need to do it manually
        }
        resolve(true);
      }, 1500);
    } else {
      // Popup blocked, try image pixel method
      const img = new Image();
      img.src = affiliateUrl;
      img.onload = () => resolve(true);
      img.onerror = () => resolve(true); // Even on error, cookie might be set
      
      setTimeout(() => resolve(true), 1000);
    }
  });
}

/**
 * Track affiliate click for analytics
 */
async function trackAffiliateClick(shortCode: string): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/api/affiliate/click`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        shortCode,
        timestamp: Date.now(),
        platform: 'EXTENSION',
        url: window.location.href,
      }),
    });
  } catch (error) {
    // Non-critical, don't block user experience
  }
}

/**
 * Show affiliate disclosure to user (for transparency)
 */
export function showAffiliateDisclosure(disclosure: string): void {
  const toast = document.createElement('div');
  toast.className = 'dealdrop-affiliate-toast';
  toast.innerHTML = `
    <span class="icon">💜</span>
    <span class="text">${disclosure}</span>
    <button class="close">×</button>
  `;
  
  toast.querySelector('.close')?.addEventListener('click', () => {
    toast.remove();
  });
  
  document.body.appendChild(toast);
  
  // Auto-dismiss after 5 seconds
  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 300);
  }, 5000);
}

/**
 * Get merchant's affiliate info for display
 */
export async function getMerchantAffiliateInfo(
  merchantDomain: string
): Promise<MerchantAffiliateInfo | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/merchants/by-domain/${encodeURIComponent(merchantDomain)}`
    );
    
    if (!response.ok) return null;
    
    const merchant = await response.json();
    
    return {
      merchantId: merchant.id,
      merchantName: merchant.name,
      hasAffiliateProgram: merchant.hasAffiliateProgram,
      network: merchant.affiliateNetwork?.name,
      commission: merchant.affiliateCommission,
    };
  } catch (error) {
    return null;
  }
}

export default {
  getAffiliateLink,
  performAffiliateRedirect,
  showAffiliateDisclosure,
  getMerchantAffiliateInfo,
};























