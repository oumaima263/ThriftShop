/**
 * ThriftShop Background Service Worker
 * 
 * Handles:
 * - Communication with content scripts
 * - Communication with native iOS app (via browser.runtime.sendNativeMessage)
 * - Coupon caching
 * - API requests
 * 
 * Compatible with: Safari (iOS/macOS), Chrome, Edge, Firefox
 */

// ============================================================
// CONFIGURATION
// ============================================================

const CONFIG = {
  API_BASE_URL: 'https://api.thriftshop.me',
  CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
  NATIVE_APP_ID: 'me.thriftshop.app'
};

// Coupon cache
const couponCache = new Map();

// Use browser API (Safari/Firefox) or chrome API
const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

// ============================================================
// MESSAGE HANDLERS
// ============================================================

browserAPI.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📨 ThriftShop BG: Received message', message.type);

  switch (message.type) {
    case 'GET_COUPONS':
      handleGetCoupons(message, sender).then(sendResponse);
      return true; // Keep channel open for async response

    case 'REPORT_RESULT':
      handleReportResult(message, sender);
      sendResponse({ success: true });
      return false;

    case 'GET_STATUS':
      sendResponse({ 
        enabled: true, 
        version: '1.0.0',
        cacheSize: couponCache.size
      });
      return false;

    default:
      console.warn('Unknown message type:', message.type);
      sendResponse({ error: 'Unknown message type' });
      return false;
  }
});

// ============================================================
// COUPON FETCHING
// ============================================================

/**
 * Handle GET_COUPONS request from content script
 */
async function handleGetCoupons(message, sender) {
  const { domain, url } = message;
  
  console.log('🔍 ThriftShop BG: Fetching coupons for', domain);

  // Check cache first
  const cached = couponCache.get(domain);
  if (cached && Date.now() - cached.timestamp < CONFIG.CACHE_DURATION) {
    console.log('📦 ThriftShop BG: Returning cached coupons');
    return { coupons: cached.coupons, fromCache: true };
  }

  try {
    // Try native app communication first (iOS Safari)
    const nativeCoupons = await fetchFromNativeApp(domain);
    if (nativeCoupons && nativeCoupons.length > 0) {
      cacheCoupons(domain, nativeCoupons);
      return { coupons: nativeCoupons, source: 'native' };
    }
  } catch (e) {
    console.log('ℹ️ Native app not available, falling back to API');
  }

  try {
    // Fetch from API
    const apiCoupons = await fetchFromAPI(domain);
    cacheCoupons(domain, apiCoupons);
    return { coupons: apiCoupons, source: 'api' };
  } catch (error) {
    console.error('❌ ThriftShop BG: Error fetching coupons', error);
    
    // Return mock data for testing
    const mockCoupons = getMockCoupons(domain);
    return { coupons: mockCoupons, source: 'mock' };
  }
}

/**
 * Fetch coupons from native iOS app
 */
async function fetchFromNativeApp(domain) {
  return new Promise((resolve, reject) => {
    // Safari's native messaging
    if (browserAPI.runtime.sendNativeMessage) {
      browserAPI.runtime.sendNativeMessage(
        CONFIG.NATIVE_APP_ID,
        { action: 'GET_COUPONS', domain: domain },
        (response) => {
          if (browserAPI.runtime.lastError) {
            reject(browserAPI.runtime.lastError);
          } else if (response && response.coupons) {
            resolve(response.coupons);
          } else {
            reject(new Error('Invalid native response'));
          }
        }
      );
    } else {
      reject(new Error('Native messaging not available'));
    }
  });
}

/**
 * Fetch coupons from ThriftShop API
 */
async function fetchFromAPI(domain) {
  const response = await fetch(
    `${CONFIG.API_BASE_URL}/api/codes/domain/${encodeURIComponent(domain)}?limit=10`,
    {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ThriftShop-Extension/1.0'
      }
    }
  );

  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }

  const data = await response.json();
  return data.codes || data || [];
}

/**
 * Mock coupons for testing
 */
function getMockCoupons(domain) {
  console.log('🎭 ThriftShop BG: Returning mock coupons for testing');
  
  return [
    {
      code: 'MACKLEMORE20',
      description: 'Code de test - 20% de réduction',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      successRate: 0.95
    },
    {
      code: 'THRIFT10',
      description: 'Code de test - 10€ de réduction',
      discountType: 'FIXED_AMOUNT',
      discountValue: 10,
      successRate: 0.88
    },
    {
      code: 'FREESHIP',
      description: 'Livraison gratuite',
      discountType: 'FREE_SHIPPING',
      discountValue: 0,
      successRate: 0.92
    }
  ];
}

/**
 * Cache coupons for a domain
 */
function cacheCoupons(domain, coupons) {
  couponCache.set(domain, {
    coupons: coupons,
    timestamp: Date.now()
  });
}

// ============================================================
// RESULT REPORTING
// ============================================================

/**
 * Handle result report from content script
 */
async function handleReportResult(message, sender) {
  const { code, success, savings, domain } = message;
  
  console.log(`📊 ThriftShop BG: Code ${code} - ${success ? 'SUCCESS' : 'FAILED'}`);

  try {
    // Report to native app
    if (browserAPI.runtime.sendNativeMessage) {
      browserAPI.runtime.sendNativeMessage(
        CONFIG.NATIVE_APP_ID,
        { 
          action: 'REPORT_RESULT',
          code: code,
          success: success,
          savings: savings,
          domain: domain
        },
        () => {} // Ignore response
      );
    }

    // Report to API
    await fetch(`${CONFIG.API_BASE_URL}/api/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'ThriftShop-Extension/1.0'
      },
      body: JSON.stringify({
        code: code,
        domain: domain,
        success: success,
        savings: savings,
        platform: 'SAFARI_EXTENSION'
      })
    });
  } catch (error) {
    console.error('❌ Error reporting result:', error);
  }
}

// ============================================================
// INSTALLATION & UPDATE HANDLERS
// ============================================================

browserAPI.runtime.onInstalled.addListener((details) => {
  console.log('🚀 ThriftShop: Extension installed', details.reason);
  
  if (details.reason === 'install') {
    // First install - could show onboarding
    console.log('Welcome to ThriftShop!');
  } else if (details.reason === 'update') {
    // Updated - could show changelog
    console.log('ThriftShop updated to', browserAPI.runtime.getManifest().version);
  }
});

// ============================================================
// BADGE & ICON MANAGEMENT
// ============================================================

/**
 * Update extension badge with coupon count
 */
function updateBadge(tabId, count) {
  if (count > 0) {
    browserAPI.action.setBadgeText({ text: count.toString(), tabId });
    browserAPI.action.setBadgeBackgroundColor({ color: '#A855F7', tabId });
  } else {
    browserAPI.action.setBadgeText({ text: '', tabId });
  }
}

// Listen for tab updates to refresh badge
browserAPI.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    try {
      const url = new URL(tab.url);
      const domain = url.hostname.replace('www.', '');
      
      const cached = couponCache.get(domain);
      if (cached) {
        updateBadge(tabId, cached.coupons.length);
      }
    } catch (e) {
      // Invalid URL, ignore
    }
  }
});

console.log('✅ ThriftShop: Background service worker initialized');


