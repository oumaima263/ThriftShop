/**
 * Tracking Service for ThriftShop Extension
 * 
 * Logs merchant visits and errors to the API for:
 * - Prioritizing scraping targets
 * - Identifying affiliate opportunities
 * - Debugging user issues
 */

const API_URL = 'https://api.thriftshop.me'; // Update with actual API URL

// Session ID (persists for browser session)
let sessionId: string | null = null;

function getSessionId(): string {
  if (!sessionId) {
    sessionId = `ext_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  return sessionId;
}

// Get browser and device info
function getDeviceInfo() {
  const ua = navigator.userAgent;
  let browser = 'unknown';
  let os = 'unknown';
  let deviceType = 'desktop';

  // Detect browser
  if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Safari')) browser = 'Safari';
  else if (ua.includes('Edge')) browser = 'Edge';

  // Detect OS
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iOS')) os = 'iOS';

  // Detect device type
  if (ua.includes('Mobile') || ua.includes('Android')) deviceType = 'mobile';
  else if (ua.includes('Tablet') || ua.includes('iPad')) deviceType = 'tablet';

  return { browser, os, deviceType };
}

// Detect platform
function getPlatform(): string {
  const ua = navigator.userAgent;
  if (ua.includes('Chrome')) return 'CHROME_EXTENSION';
  if (ua.includes('Firefox')) return 'FIREFOX_EXTENSION';
  if (ua.includes('Safari')) return 'SAFARI_EXTENSION';
  if (ua.includes('Edge')) return 'EDGE_EXTENSION';
  return 'CHROME_EXTENSION';
}

// Detect page type
function detectPageType(url: string): string {
  const urlLower = url.toLowerCase();
  
  if (urlLower.includes('/checkout') || urlLower.includes('/payment') || urlLower.includes('/order')) {
    return 'CHECKOUT';
  }
  if (urlLower.includes('/cart') || urlLower.includes('/basket') || urlLower.includes('/panier')) {
    return 'CART';
  }
  if (urlLower.includes('/product') || urlLower.includes('/item') || urlLower.includes('/p/')) {
    return 'PRODUCT';
  }
  if (urlLower.includes('/category') || urlLower.includes('/c/') || urlLower.includes('/collection')) {
    return 'CATEGORY';
  }
  if (urlLower.includes('/account') || urlLower.includes('/profile') || urlLower.includes('/mon-compte')) {
    return 'ACCOUNT';
  }
  if (url.split('/').filter(Boolean).length <= 3) {
    return 'HOME';
  }
  return 'OTHER';
}

// Offline queue for batch sending
let offlineQueue: any[] = [];
const MAX_QUEUE_SIZE = 100;

// ============================================
// LOG MERCHANT VISIT
// ============================================

export async function logMerchantVisit(data: {
  url: string;
  promoFieldDetected?: boolean;
  codeApplied?: boolean;
  codeUsed?: string;
  codeWorked?: boolean;
}) {
  try {
    const domain = new URL(data.url).hostname.replace('www.', '');
    const deviceInfo = getDeviceInfo();

    const payload = {
      domain,
      platform: getPlatform(),
      country: navigator.language?.split('-')[1] || undefined,
      locale: navigator.language,
      pageType: detectPageType(data.url),
      pageUrl: data.url,
      promoFieldDetected: data.promoFieldDetected ?? false,
      codeApplied: data.codeApplied ?? false,
      codeUsed: data.codeUsed,
      codeWorked: data.codeWorked,
      sessionId: getSessionId(),
      ...deviceInfo,
    };

    // Try to send immediately
    const success = await sendToAPI('/api/tracking/visit', payload);
    
    if (!success) {
      // Queue for later
      addToQueue({ type: 'visit', ...payload, timestamp: Date.now() });
    }
  } catch (error) {
    console.error('Error logging visit:', error);
  }
}

// ============================================
// LOG ERROR
// ============================================

export async function logError(data: {
  type: string;
  message: string;
  stack?: string;
  url?: string;
  metadata?: any;
}) {
  try {
    const deviceInfo = getDeviceInfo();
    const domain = data.url ? new URL(data.url).hostname.replace('www.', '') : undefined;

    const payload = {
      type: data.type,
      message: data.message,
      stack: data.stack,
      platform: getPlatform(),
      version: chrome.runtime.getManifest?.()?.version,
      sessionId: getSessionId(),
      url: data.url,
      domain,
      metadata: data.metadata,
      ...deviceInfo,
    };

    // Try to send immediately
    const success = await sendToAPI('/api/tracking/error', payload);
    
    if (!success) {
      // Queue for later
      addToQueue({ type: 'error', ...payload, timestamp: Date.now() });
    }
  } catch (error) {
    console.error('Error logging error:', error);
  }
}

// ============================================
// QUEUE MANAGEMENT
// ============================================

function addToQueue(item: any) {
  offlineQueue.push(item);
  
  // Limit queue size
  if (offlineQueue.length > MAX_QUEUE_SIZE) {
    offlineQueue = offlineQueue.slice(-MAX_QUEUE_SIZE);
  }

  // Save to storage
  chrome.storage.local.set({ trackingQueue: offlineQueue });
}

export async function flushQueue() {
  // Load queue from storage
  const stored = await chrome.storage.local.get('trackingQueue');
  const queue = stored.trackingQueue || offlineQueue;

  if (queue.length === 0) return;

  const visits = queue.filter((i: any) => i.type === 'visit');
  const errors = queue.filter((i: any) => i.type === 'error');

  try {
    const success = await sendToAPI('/api/tracking/batch', { visits, errors });
    
    if (success) {
      // Clear queue
      offlineQueue = [];
      await chrome.storage.local.remove('trackingQueue');
      console.log(`Flushed ${queue.length} tracking events`);
    }
  } catch (error) {
    console.error('Error flushing queue:', error);
  }
}

// ============================================
// API COMMUNICATION
// ============================================

async function sendToAPI(endpoint: string, data: any): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    return response.ok;
  } catch (error) {
    console.warn(`Failed to send to ${endpoint}:`, error instanceof Error ? error.message : error);
    return false;
  }
}

// ============================================
// AUTOMATIC FLUSH
// ============================================

// Flush queue periodically (every 5 minutes)
setInterval(flushQueue, 5 * 60 * 1000);

// Flush on startup
if (typeof chrome !== 'undefined' && chrome.storage) {
  chrome.storage.local.get('trackingQueue', (result) => {
    if (result.trackingQueue?.length > 0) {
      offlineQueue = result.trackingQueue;
      flushQueue();
    }
  });
}

// ============================================
// EXPORTS
// ============================================

export default {
  logMerchantVisit,
  logError,
  flushQueue,
};























