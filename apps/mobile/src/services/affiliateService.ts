/**
 * Mobile Affiliate Service
 * 
 * Handles affiliate link generation and tracking for mobile apps.
 * Works with both in-app browser (WebView) and external browser.
 * 
 * Flow:
 * 1. User clicks on a code
 * 2. We generate affiliate URL with code in URL if supported
 * 3. Open in browser (external or WebView)
 * 4. Track the click
 * 5. Earn commission when user purchases
 */

import { Linking, Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Clipboard from 'expo-clipboard';

// API Configuration
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.thriftshop.me';
const AWIN_PUBLISHER_ID = process.env.EXPO_PUBLIC_AWIN_PUBLISHER_ID || '2687410';
const CJ_PUBLISHER_ID = process.env.EXPO_PUBLIC_CJ_PUBLISHER_ID || '';

// Amazon Associates tags by locale/domain
const AMAZON_TAGS: Record<string, string> = {
  'amazon.fr': '1475147513505-21',      // Amazon France
  'amazon.es': '1475147513585-21',      // Amazon Spain
  'amazon.it': '147514751350b-21',      // Amazon Italy
  'amazon.de': '147514751350d-21',      // Amazon Germany
  'amazon.co.uk': '147514751350f-21',   // Amazon UK
};

/**
 * Get Amazon Associates tag for a given domain
 */
function getAmazonTag(domain: string): string | null {
  const normalizedDomain = domain.replace('www.', '').toLowerCase();
  
  // Check exact match
  if (AMAZON_TAGS[normalizedDomain]) {
    return AMAZON_TAGS[normalizedDomain];
  }
  
  // Extract domain from hostname (e.g., amazon.fr from www.amazon.fr)
  const domainParts = normalizedDomain.split('.');
  if (domainParts.length >= 2) {
    const domainKey = domainParts.slice(-2).join('.');
    if (AMAZON_TAGS[domainKey]) {
      return AMAZON_TAGS[domainKey];
    }
  }
  
  // Default to UK tag if it's an Amazon domain but no specific match
  if (normalizedDomain.includes('amazon.')) {
    return AMAZON_TAGS['amazon.co.uk']; // Fallback to UK (English default)
  }
  
  return null;
}

// Types
export interface MerchantConfig {
  domain: string;
  name: string;
  affiliateNetwork: 'awin' | 'cj' | 'amazon' | 'direct';
  affiliateMerchantId: string;
  baseUrl: string;
  couponParam?: string; // If set, code can be embedded in URL
  checkoutUrl?: string;
}

export interface ShopLinkResult {
  url: string;
  affiliateUrl: string;
  isAffiliate: boolean;
  codeInUrl: boolean;
  disclosure: string;
}

// Merchant configurations with affiliate info
const MERCHANTS: Record<string, MerchantConfig> = {
  // Sites WITH coupon in URL support ✅
  'shein.com': {
    domain: 'shein.com',
    name: 'SHEIN',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '50359',
    baseUrl: 'https://fr.shein.com',
    couponParam: '?couponCode={code}',
    checkoutUrl: 'https://fr.shein.com/cart',
  },
  'asos.com': {
    domain: 'asos.com',
    name: 'ASOS',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '14326',
    baseUrl: 'https://www.asos.com/fr/',
    couponParam: '?promocode={code}',
    checkoutUrl: 'https://www.asos.com/bag',
  },
  'boohoo.com': {
    domain: 'boohoo.com',
    name: 'Boohoo',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '10180',
    baseUrl: 'https://fr.boohoo.com',
    couponParam: '?promo_code={code}',
  },
  'prettylittlething.com': {
    domain: 'prettylittlething.com',
    name: 'PrettyLittleThing',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '10174',
    baseUrl: 'https://www.prettylittlething.fr',
    couponParam: '?coupon={code}',
  },
  'gymshark.com': {
    domain: 'gymshark.com',
    name: 'Gymshark',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '18498',
    baseUrl: 'https://www.gymshark.com/fr',
    couponParam: '?discount={code}',
  },
  'hellofresh.fr': {
    domain: 'hellofresh.fr',
    name: 'HelloFresh',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '15325',
    baseUrl: 'https://www.hellofresh.fr',
    couponParam: '?c={code}',
    checkoutUrl: 'https://www.hellofresh.fr/plans',
  },
  'nordvpn.com': {
    domain: 'nordvpn.com',
    name: 'NordVPN',
    affiliateNetwork: 'cj',
    affiliateMerchantId: '',
    baseUrl: 'https://nordvpn.com',
    couponParam: '?coupon={code}',
    checkoutUrl: 'https://nordvpn.com/checkout/',
  },
  
  // Sites WITHOUT coupon in URL support
  'zalando.fr': {
    domain: 'zalando.fr',
    name: 'Zalando',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '14339',
    baseUrl: 'https://www.zalando.fr',
  },
  'nike.com': {
    domain: 'nike.com',
    name: 'Nike',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '19908',
    baseUrl: 'https://www.nike.com/fr/',
  },
  'hm.com': {
    domain: 'hm.com',
    name: 'H&M',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '14340',
    baseUrl: 'https://www2.hm.com/fr_fr/',
  },
  'adidas.com': {
    domain: 'adidas.com',
    name: 'Adidas',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '10341',
    baseUrl: 'https://www.adidas.fr',
  },
  'sephora.fr': {
    domain: 'sephora.fr',
    name: 'Sephora',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '14290',
    baseUrl: 'https://www.sephora.fr',
  },
  'amazon.fr': {
    domain: 'amazon.fr',
    name: 'Amazon',
    affiliateNetwork: 'amazon',
    affiliateMerchantId: '',
    baseUrl: 'https://www.amazon.fr',
  },
  'booking.com': {
    domain: 'booking.com',
    name: 'Booking.com',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '6607',
    baseUrl: 'https://www.booking.com',
  },
  'fnac.com': {
    domain: 'fnac.com',
    name: 'Fnac',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '12498',
    baseUrl: 'https://www.fnac.com',
  },
};

/**
 * Generate affiliate link with optional coupon in URL
 */
export function generateAffiliateLink(
  merchantDomain: string,
  code?: string
): ShopLinkResult {
  // Normalize domain
  const normalizedDomain = merchantDomain.replace('www.', '').toLowerCase();
  
  // Find merchant config
  const merchant = Object.values(MERCHANTS).find(m => 
    normalizedDomain.includes(m.domain) || m.domain.includes(normalizedDomain)
  );
  
  if (!merchant) {
    // Unknown merchant - direct link, no affiliate
    return {
      url: `https://${merchantDomain}`,
      affiliateUrl: `https://${merchantDomain}`,
      isAffiliate: false,
      codeInUrl: false,
      disclosure: '',
    };
  }
  
  // Build target URL with coupon if supported
  let targetUrl = merchant.checkoutUrl || merchant.baseUrl;
  let codeInUrl = false;
  
  if (code && merchant.couponParam) {
    targetUrl = targetUrl + merchant.couponParam.replace('{code}', code);
    codeInUrl = true;
  }
  
  // Generate affiliate URL based on network
  let affiliateUrl = targetUrl;
  let isAffiliate = false;
  
  switch (merchant.affiliateNetwork) {
    case 'awin':
      if (AWIN_PUBLISHER_ID && merchant.affiliateMerchantId) {
        affiliateUrl = `https://www.awin1.com/cread.php?awinmid=${merchant.affiliateMerchantId}&awinaffid=${AWIN_PUBLISHER_ID}&ued=${encodeURIComponent(targetUrl)}`;
        isAffiliate = true;
      }
      break;
    
    case 'cj':
      if (CJ_PUBLISHER_ID) {
        affiliateUrl = `https://www.anrdoezrs.net/links/${CJ_PUBLISHER_ID}/type/dlg/?u=${encodeURIComponent(targetUrl)}`;
        isAffiliate = true;
      }
      break;
    
    case 'amazon': {
      // Amazon uses locale-specific tag parameter based on domain
      const amazonTag = getAmazonTag(merchantDomain) || process.env.EXPO_PUBLIC_AMAZON_TAG;
      if (amazonTag) {
        // Remove existing tag parameter if present
        const urlWithoutTag = targetUrl.replace(/[?&]tag=[^&]*/g, '');
        const separator = urlWithoutTag.includes('?') ? '&' : '?';
        affiliateUrl = `${urlWithoutTag}${separator}tag=${amazonTag}`;
        isAffiliate = true;
      }
      break;
    }
  }
  
  return {
    url: targetUrl,
    affiliateUrl,
    isAffiliate,
    codeInUrl,
    disclosure: isAffiliate 
      ? 'Ce lien est un lien affilié. ThriftShop peut recevoir une commission sans frais pour vous.'
      : '',
  };
}

/**
 * Open merchant link with affiliate tracking
 * Copies code to clipboard if not in URL
 */
export async function openShopLink(
  merchantDomain: string,
  code?: string,
  options: {
    useInAppBrowser?: boolean;
    trackClick?: boolean;
  } = {}
): Promise<void> {
  const { useInAppBrowser = true, trackClick = true } = options;
  
  // Generate affiliate link
  const result = generateAffiliateLink(merchantDomain, code);
  
  // Copy code to clipboard if not embedded in URL
  if (code && !result.codeInUrl) {
    await Clipboard.setStringAsync(code);
  }
  
  // Track the click
  if (trackClick) {
    trackAffiliateClick(merchantDomain, code, result.isAffiliate);
  }
  
  // Open the link
  if (useInAppBrowser) {
    // Use expo-web-browser for in-app experience
    await WebBrowser.openBrowserAsync(result.affiliateUrl, {
      dismissButtonStyle: 'close',
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
      toolbarColor: '#8B5CF6',
      controlsColor: '#FFFFFF',
    });
  } else {
    // Open in external browser
    await Linking.openURL(result.affiliateUrl);
  }
}

/**
 * Track affiliate click for analytics
 */
async function trackAffiliateClick(
  merchantDomain: string,
  code?: string,
  isAffiliate?: boolean
): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/api/affiliate/click`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchantDomain,
        code,
        isAffiliate,
        platform: Platform.OS === 'ios' ? 'IOS_APP' : 'ANDROID_APP',
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (error) {
    // Non-blocking, don't fail the user experience
    console.warn('Failed to track affiliate click:', error);
  }
}

/**
 * Get merchant info for display
 */
export function getMerchantInfo(domain: string): MerchantConfig | null {
  const normalizedDomain = domain.replace('www.', '').toLowerCase();
  return Object.values(MERCHANTS).find(m => 
    normalizedDomain.includes(m.domain) || m.domain.includes(normalizedDomain)
  ) || null;
}

/**
 * Check if a merchant supports coupon in URL
 */
export function supportsCouponInUrl(domain: string): boolean {
  const merchant = getMerchantInfo(domain);
  return !!merchant?.couponParam;
}

export default {
  generateAffiliateLink,
  openShopLink,
  getMerchantInfo,
  supportsCouponInUrl,
};

