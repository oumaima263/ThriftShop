/**
 * DealDrop Extension - Background Service Worker
 * Handles API communication, code caching, and affiliate tracking
 */

import { API_BASE_URL, CACHE_DURATION_MS } from '../config';
import type { PromoCode, Merchant } from '@dealdrop/shared';

// Types
interface CachedCodes {
  codes: PromoCode[];
  timestamp: number;
  merchant: string;
}

// Cache storage
const codeCache = new Map<string, CachedCodes>();

// Initialize extension
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('🎯 DealDrop installed:', details.reason);
  
  // Set default settings
  await chrome.storage.local.set({
    autoApply: true,
    showNotifications: true,
    locale: navigator.language.split('-')[0] || 'en',
    totalSavings: 0,
    codesApplied: 0,
  });
  
  // Setup periodic code validation alarm (every minute)
  chrome.alarms.create('validateCodes', { periodInMinutes: 1 });
});

// Handle alarms
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'validateCodes') {
    await validateCachedCodes();
  }
});

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse);
  return true; // Keep channel open for async response
});

async function handleMessage(
  message: { type: string; payload?: any },
  sender: chrome.runtime.MessageSender
): Promise<any> {
  switch (message.type) {
    case 'GET_CODES':
      return getCodesForMerchant(message.payload.domain);
    
    case 'VERIFY_CODE':
      return verifyCode(message.payload.code, message.payload.merchantId);
    
    case 'TRACK_USAGE':
      return trackCodeUsage(message.payload);
    
    case 'GET_SETTINGS':
      return chrome.storage.local.get([
        'autoApply',
        'showNotifications',
        'locale',
        'totalSavings',
        'codesApplied',
      ]);
    
    case 'UPDATE_SETTINGS':
      return chrome.storage.local.set(message.payload);
    
    case 'GET_STATS':
      return getStats();
    
    // Store code from ThriftShop website for auto-fill
    case 'THRIFTSHOP_STORE_CODE':
      return storePendingCode(message.payload.code, message.payload.merchant);
    
    // Get pending code for auto-fill
    case 'GET_PENDING_CODE':
      return getPendingCode();
    
    // Mark code as applied
    case 'MARK_CODE_APPLIED':
      return markCodeApplied();
    
    default:
      console.warn('Unknown message type:', message.type);
      return { error: 'Unknown message type' };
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

/**
 * Fetch promo codes for a merchant domain
 */
async function getCodesForMerchant(domain: string): Promise<{ codes: PromoCode[]; merchant?: Merchant }> {
  // Check cache first
  const cached = codeCache.get(domain);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION_MS) {
    console.log(`📦 Cache hit for ${domain}`);
    return { codes: cached.codes };
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/codes/merchant/${encodeURIComponent(domain)}`);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Update cache
    codeCache.set(domain, {
      codes: data.codes,
      timestamp: Date.now(),
      merchant: domain,
    });
    
    // Update badge if codes found
    if (data.codes.length > 0) {
      await updateBadge(data.codes.length);
    }
    
    return data;
  } catch (error) {
    console.error('Failed to fetch codes:', error);
    return { codes: [] };
  }
}

/**
 * Verify a promo code works
 */
async function verifyCode(code: string, merchantId: string): Promise<{ valid: boolean }> {
  try {
    const response = await fetch(`${API_BASE_URL}/codes/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, merchantId }),
    });
    
    return response.json();
  } catch (error) {
    console.error('Failed to verify code:', error);
    return { valid: false };
  }
}

/**
 * Track when a code is used
 */
async function trackCodeUsage(payload: {
  codeId: string;
  success: boolean;
  savings?: number;
  orderValue?: number;
}): Promise<void> {
  try {
    // Update local stats
    const stats = await chrome.storage.local.get(['totalSavings', 'codesApplied']);
    
    if (payload.success) {
      await chrome.storage.local.set({
        totalSavings: (stats.totalSavings || 0) + (payload.savings || 0),
        codesApplied: (stats.codesApplied || 0) + 1,
      });
    }
    
    // Send to API
    await fetch(`${API_BASE_URL}/codes/usage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        platform: 'WEB_EXTENSION',
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (error) {
    console.error('Failed to track usage:', error);
  }
}

/**
 * Update extension badge with code count
 */
async function updateBadge(count: number): Promise<void> {
  await chrome.action.setBadgeText({ text: count > 0 ? count.toString() : '' });
  await chrome.action.setBadgeBackgroundColor({ color: '#10B981' }); // Green
}

/**
 * Validate cached codes periodically
 */
async function validateCachedCodes(): Promise<void> {
  console.log('🔄 Validating cached codes...');
  // This would call the API to check for expired codes
  // For now, just clear old cache entries
  const now = Date.now();
  for (const [domain, cached] of codeCache.entries()) {
    if (now - cached.timestamp > CACHE_DURATION_MS) {
      codeCache.delete(domain);
    }
  }
}

/**
 * Get user statistics
 */
async function getStats(): Promise<{ totalSavings: number; codesApplied: number }> {
  const stats = await chrome.storage.local.get(['totalSavings', 'codesApplied']);
  return {
    totalSavings: stats.totalSavings || 0,
    codesApplied: stats.codesApplied || 0,
  };
}

console.log('🎯 DealDrop background service worker started');



