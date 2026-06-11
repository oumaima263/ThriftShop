/**
 * ThriftShop Extension - Background Service Worker
 * Handles API calls, message routing, and background tasks
 */

import { API_BASE_URL } from '../config';

// Cache for codes (domain -> codes)
const codesCache = new Map<string, { codes: any[]; timestamp: number }>();
const CACHE_DURATION = 60 * 1000; // 1 minute

/**
 * Handle messages from content scripts and popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender)
    .then(response => sendResponse({ success: true, ...response }))
    .catch(error => sendResponse({ success: false, error: error.message }));
  
  return true; // Keep channel open for async response
});

async function handleMessage(message: any, sender: chrome.runtime.MessageSender) {
  const { type, payload } = message;

  switch (type) {
    case 'GET_CODES':
      return await getCodes(payload.domain);
    
    case 'GET_AFFILIATE_LINK':
      return await getAffiliateLink(payload.domain, payload.codeId);
    
    case 'GET_SETTINGS':
      return await getSettings();
    
    case 'UPDATE_SETTINGS':
      return await updateSettings(payload);
    
    case 'GET_STATS':
      return await getStats();
    
    case 'TRACK_USAGE':
      return await trackUsage(payload);
    
    case 'TRACK_EVENT':
      return await trackEvent(payload);
    
    // Store code from ThriftShop website for auto-fill
    case 'THRIFTSHOP_STORE_CODE':
      return await storePendingCode(payload.code, payload.merchant);
    
    // Get pending code for auto-fill
    case 'GET_PENDING_CODE':
      return await getPendingCode();
    
    // Mark code as applied
    case 'MARK_CODE_APPLIED':
      return await markCodeApplied();
    
    default:
      throw new Error(`Unknown message type: ${type}`);
  }
}

/**
 * GET_CODES - Fetch promo codes for a domain
 */
async function getCodes(domain: string) {
  // Check cache
  const cached = codesCache.get(domain);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return { codes: cached.codes };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/codes/merchant/${domain}`);
    const data = await response.json();
    
    const codes = data.data?.codes || [];
    
    // Update cache
    codesCache.set(domain, {
      codes,
      timestamp: Date.now(),
    });
    
    return { codes };
  } catch (error) {
    console.error('Failed to fetch codes:', error);
    // Return cached data if available, even if expired
    if (cached) {
      return { codes: cached.codes, fromCache: true, error: 'fetch_failed' };
    }
    return { codes: [], error: 'fetch_failed' };
  }
}

/**
 * GET_AFFILIATE_LINK - Get affiliate link for auto-apply scenarios
 */
async function getAffiliateLink(domain: string, codeId?: string) {
  try {
    const url = codeId 
      ? `${API_BASE_URL}/affiliate/auto-apply/${domain}?codeId=${codeId}`
      : `${API_BASE_URL}/affiliate/auto-apply/${domain}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    return {
      trackingUrl: data.data?.trackingUrl || null,
      disclosure: data.data?.disclosure || null,
    };
  } catch (error) {
    console.error('Failed to fetch affiliate link:', error);
    return {
      trackingUrl: null,
      disclosure: null,
      error: 'fetch_failed',
    };
  }
}

/**
 * GET_SETTINGS - Get user settings
 */
async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.local.get([
      'autoApply',
      'showNotifications',
      'locale',
      'analytics',
      'supportThriftShop',
      'affiliateAutoSupport',
    ], (result) => {
      resolve({
        autoApply: result.autoApply !== false, // Default: true
        showNotifications: result.showNotifications !== false, // Default: true
        locale: result.locale || 'en',
        analytics: result.analytics !== false, // Default: true
        supportThriftShop: result.supportThriftShop !== false, // Default: true
        affiliateAutoSupport: result.affiliateAutoSupport !== false, // Default: true
      });
    });
  });
}

/**
 * UPDATE_SETTINGS - Update user settings
 */
async function updateSettings(settings: any) {
  return new Promise((resolve) => {
    chrome.storage.local.set(settings, () => {
      resolve({ success: true });
    });
  });
}

/**
 * GET_STATS - Get user statistics
 */
async function getStats() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['totalSavings', 'codesApplied'], (result) => {
      resolve({
        totalSavings: result.totalSavings || 0,
        codesApplied: result.codesApplied || 0,
      });
    });
  });
}

/**
 * TRACK_USAGE - Track code usage
 */
async function trackUsage(payload: any) {
  try {
    // Store locally
    chrome.storage.local.get(['totalSavings', 'codesApplied'], (result) => {
      chrome.storage.local.set({
        totalSavings: (result.totalSavings || 0) + (payload.savings || 0),
        codesApplied: (result.codesApplied || 0) + 1,
      });
    });
    
    // Send to API (optional, for analytics)
    // await fetch(`${API_BASE_URL}/tracking/usage`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(payload),
    // });
    
    return { success: true };
  } catch (error) {
    console.error('Failed to track usage:', error);
    return { success: false };
  }
}

/**
 * TRACK_EVENT - Track custom events
 */
async function trackEvent(payload: any) {
  try {
    // Store locally or send to API
    console.log('Event tracked:', payload);
    return { success: true };
  } catch (error) {
    console.error('Failed to track event:', error);
    return { success: false };
  }
}

/**
 * Store a pending code to be auto-filled
 */
async function storePendingCode(code: string, merchant: string): Promise<{ success: boolean }> {
  await chrome.storage.local.set({
    pendingCode: {
      code,
      merchant,
      timestamp: Date.now(),
      applied: false,
    }
  });
  console.log('💾 Stored pending code:', code, 'for', merchant);
  return { success: true };
}

/**
 * Get pending code for auto-fill
 */
async function getPendingCode(): Promise<{ code: string; merchant: string } | null> {
  const result = await chrome.storage.local.get('pendingCode');
  const pending = result.pendingCode;

  if (!pending) return null;

  // Check if expired (30 minutes)
  if (Date.now() - pending.timestamp > 30 * 60 * 1000) {
    await chrome.storage.local.remove('pendingCode');
    return null;
  }

  // Check if already applied
  if (pending.applied) return null;

  return { code: pending.code, merchant: pending.merchant };
}

/**
 * Mark code as applied
 */
async function markCodeApplied(): Promise<{ success: boolean }> {
  const result = await chrome.storage.local.get('pendingCode');
  if (result.pendingCode) {
    result.pendingCode.applied = true;
    await chrome.storage.local.set({ pendingCode: result.pendingCode });
    return { success: true };
  }
  return { success: false };
}

// Clear cache periodically
setInterval(() => {
  const now = Date.now();
  for (const [domain, cached] of codesCache.entries()) {
    if (now - cached.timestamp > CACHE_DURATION) {
      codesCache.delete(domain);
    }
  }
}, 5 * 60 * 1000); // Every 5 minutes

console.log('✅ ThriftShop background service worker loaded');
