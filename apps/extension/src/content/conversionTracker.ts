/**
 * Conversion Tracking for Extension
 * Detects when user completes a purchase and reports conversion
 */

import { API_BASE_URL } from '../config';

// Fix API URL for production
const API_URL = API_BASE_URL.includes('localhost') 
  ? API_BASE_URL 
  : API_BASE_URL.replace('/api', '');

interface CookieCheckResult {
  hasAffiliateProgram: boolean;
  hasCookie: boolean;
  networkId?: string;
  networkName?: string;
  cookieName?: string;
}

/**
 * Check if affiliate cookie is present for current domain
 */
export async function checkAffiliateCookie(domain: string): Promise<CookieCheckResult> {
  try {
    const response = await fetch(
      `${API_URL}/api/conversion/check-cookie?domain=${encodeURIComponent(domain)}&platform=WEB_EXTENSION`
    );
    const data = await response.json();
    
    if (!data.success || !data.data.hasAffiliateProgram) {
      return { hasAffiliateProgram: false, hasCookie: false };
    }
    
    const cookieName = data.data.cookieName;
    if (!cookieName) {
      return { 
        hasAffiliateProgram: true, 
        hasCookie: false,
        networkId: data.data.networkId,
        networkName: data.data.networkName,
      };
    }
    
    // Check if cookie exists
    const hasCookie = document.cookie.split(';').some(cookie => {
      const [name] = cookie.trim().split('=');
      return name === cookieName || name.startsWith(cookieName);
    });
    
    return {
      hasAffiliateProgram: true,
      hasCookie,
      networkId: data.data.networkId,
      networkName: data.data.networkName,
      cookieName,
    };
  } catch (error) {
    console.error('Failed to check affiliate cookie:', error);
    return { hasAffiliateProgram: false, hasCookie: false };
  }
}

/**
 * Detect if user completed a purchase
 * Monitors for order confirmation pages or success indicators
 */
export function detectPurchaseCompletion(): boolean {
  const url = window.location.href.toLowerCase();
  const pathname = window.location.pathname.toLowerCase();
  const pageText = document.body?.innerText?.toLowerCase() || '';
  
  // Common order confirmation indicators
  const confirmationIndicators = [
    'order confirmation',
    'order confirmed',
    'thank you for your order',
    'merci pour votre commande',
    'vielen dank für ihre bestellung',
    'gracias por tu pedido',
    'order number',
    'order #',
    'commande #',
    'bestellnummer',
    'order summary',
    'purchase complete',
    'payment successful',
    'payment confirmed',
  ];
  
  const confirmationPaths = [
    '/order-confirmation',
    '/order/confirmation',
    '/checkout/success',
    '/checkout/thank-you',
    '/thank-you',
    '/success',
    '/order-success',
    '/confirmation',
  ];
  
  // Check URL path
  if (confirmationPaths.some(path => pathname.includes(path))) {
    return true;
  }
  
  // Check page content
  if (confirmationIndicators.some(indicator => pageText.includes(indicator))) {
    return true;
  }
  
  // Check for order number in URL params
  const params = new URLSearchParams(window.location.search);
  if (params.get('order') || params.get('orderId') || params.get('order_id')) {
    return true;
  }
  
  return false;
}

/**
 * Extract order value from page (if available)
 */
export function extractOrderValue(): number | undefined {
  const pageText = document.body?.innerText || '';
  
  // Look for common price patterns
  const pricePatterns = [
    /total[:\s]+€?(\d+[.,]\d{2})/i,
    /total[:\s]+(\d+[.,]\d{2})\s*€/i,
    /order total[:\s]+€?(\d+[.,]\d{2})/i,
    /amount paid[:\s]+€?(\d+[.,]\d{2})/i,
    /prix total[:\s]+€?(\d+[.,]\d{2})/i,
  ];
  
  for (const pattern of pricePatterns) {
    const match = pageText.match(pattern);
    if (match) {
      const value = parseFloat(match[1].replace(',', '.'));
      if (!isNaN(value) && value > 0) {
        return value;
      }
    }
  }
  
  return undefined;
}

/**
 * Extract savings from page (if available)
 */
export function extractSavings(): number | undefined {
  const pageText = document.body?.innerText || '';
  
  const savingsPatterns = [
    /saved[:\s]+€?(\d+[.,]\d{2})/i,
    /savings[:\s]+€?(\d+[.,]\d{2})/i,
    /discount[:\s]+€?(\d+[.,]\d{2})/i,
    /économisé[:\s]+€?(\d+[.,]\d{2})/i,
    /rabatt[:\s]+€?(\d+[.,]\d{2})/i,
  ];
  
  for (const pattern of savingsPatterns) {
    const match = pageText.match(pattern);
    if (match) {
      const value = parseFloat(match[1].replace(',', '.'));
      if (!isNaN(value) && value > 0) {
        return value;
      }
    }
  }
  
  return undefined;
}

/**
 * Report conversion to API
 */
export async function reportConversion(params: {
  domain: string;
  codeId?: string;
  orderValue?: number;
  savings?: number;
  hadAffiliateCookie: boolean;
  affiliateNetworkId?: string;
  cookieDetectedAt?: Date;
}): Promise<void> {
  try {
    // Get session ID from storage
    const storage = await chrome.storage.local.get(['sessionId', 'userId']);
    const sessionId = storage.sessionId || `ext_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Store session ID if not exists
    if (!storage.sessionId) {
      await chrome.storage.local.set({ sessionId });
    }
    
    const response = await fetch(`${API_URL}/api/conversion/report`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': storage.userId || '',
      },
      body: JSON.stringify({
        ...params,
        platform: 'WEB_EXTENSION',
        detectionMethod: 'EXTENSION_AUTO_APPLY',
        sessionId,
      }),
    });
    
    if (!response.ok) {
      console.error('Failed to report conversion:', await response.text());
    } else {
      console.log('✅ Conversion reported successfully');
    }
  } catch (error) {
    console.error('Error reporting conversion:', error);
  }
}

/**
 * Monitor for purchase completion and report conversion
 */
export async function monitorPurchaseCompletion(domain: string, codeId?: string): Promise<void> {
  // Check immediately if already on confirmation page
  if (detectPurchaseCompletion()) {
    await handlePurchaseCompletion(domain, codeId);
    return;
  }
  
  // Monitor for navigation to confirmation page
  let lastUrl = window.location.href;
  
  const checkForCompletion = async () => {
    const currentUrl = window.location.href;
    
    // If URL changed, check if it's a confirmation page
    if (currentUrl !== lastUrl) {
      lastUrl = currentUrl;
      
      // Wait a bit for page to load
      setTimeout(async () => {
        if (detectPurchaseCompletion()) {
          await handlePurchaseCompletion(domain, codeId);
        }
      }, 2000);
    }
  };
  
  // Check periodically
  const interval = setInterval(checkForCompletion, 3000);
  
  // Also listen for navigation events
  window.addEventListener('popstate', checkForCompletion);
  
  // Stop monitoring after 5 minutes
  setTimeout(() => {
    clearInterval(interval);
    window.removeEventListener('popstate', checkForCompletion);
  }, 5 * 60 * 1000);
}

/**
 * Handle purchase completion
 */
async function handlePurchaseCompletion(domain: string, codeId?: string): Promise<void> {
  console.log('🛒 Purchase completion detected!');
  
  // Check for affiliate cookie
  const cookieCheck = await checkAffiliateCookie(domain);
  
  // Extract order value and savings
  const orderValue = extractOrderValue();
  const savings = extractSavings();
  
  // Report conversion
  await reportConversion({
    domain,
    codeId,
    orderValue,
    savings,
    hadAffiliateCookie: cookieCheck.hasCookie,
    affiliateNetworkId: cookieCheck.networkId,
    cookieDetectedAt: cookieCheck.hasCookie ? new Date() : undefined,
  });
}

