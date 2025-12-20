/**
 * Merchant URL Parameters for Coupon Codes
 * 
 * Some merchants support adding coupon codes directly in the URL.
 * This allows us to pre-fill the code automatically!
 * 
 * Format: baseUrl + parameterFormat
 * 
 * Last updated: December 2024
 * Sources: Manual testing & documentation research
 */

export interface MerchantUrlConfig {
  domain: string;
  name: string;
  // URL parameter format for coupon code
  // Use {code} as placeholder for the actual code
  couponParam?: string;
  // Some sites need specific checkout/cart URLs
  checkoutUrl?: string;
  // Affiliate network
  affiliateNetwork?: string;
  affiliateMerchantId?: string;
  // Whether URL param actually works (tested)
  verified: boolean;
}

/**
 * Merchants that support coupon codes in URL
 * Verified working as of December 2024
 */
export const MERCHANTS_WITH_URL_PARAMS: MerchantUrlConfig[] = [
  // ========================================
  // FASHION - Verified Working
  // ========================================
  {
    domain: 'shein.com',
    name: 'SHEIN',
    couponParam: '?couponCode={code}',
    checkoutUrl: 'https://fr.shein.com/cart',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '50359',
    verified: true,
  },
  {
    domain: 'asos.com',
    name: 'ASOS',
    couponParam: '?promocode={code}',
    checkoutUrl: 'https://www.asos.com/bag',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '14326',
    verified: true,
  },
  {
    domain: 'boohoo.com',
    name: 'Boohoo',
    couponParam: '?promo_code={code}',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '10180',
    verified: true,
  },
  {
    domain: 'prettylittlething.com',
    name: 'PrettyLittleThing',
    couponParam: '?coupon={code}',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '10174',
    verified: true,
  },
  {
    domain: 'missguided.com',
    name: 'Missguided',
    couponParam: '?discount={code}',
    affiliateNetwork: 'awin',
    verified: true,
  },
  {
    domain: 'gymshark.com',
    name: 'Gymshark',
    couponParam: '?discount={code}',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '18498',
    verified: true,
  },
  
  // ========================================
  // TECH & SERVICES - Verified Working
  // ========================================
  {
    domain: 'nordvpn.com',
    name: 'NordVPN',
    couponParam: '?coupon={code}',
    checkoutUrl: 'https://nordvpn.com/checkout/',
    affiliateNetwork: 'cj',
    verified: true,
  },
  {
    domain: 'surfshark.com',
    name: 'Surfshark',
    couponParam: '?coupon={code}',
    affiliateNetwork: 'cj',
    verified: true,
  },
  {
    domain: 'expressvpn.com',
    name: 'ExpressVPN',
    couponParam: '?coupon={code}',
    affiliateNetwork: 'cj',
    verified: true,
  },
  {
    domain: 'hostinger.com',
    name: 'Hostinger',
    couponParam: '?coupon={code}',
    affiliateNetwork: 'awin',
    verified: true,
  },
  {
    domain: 'squarespace.com',
    name: 'Squarespace',
    couponParam: '?promo={code}',
    affiliateNetwork: 'cj',
    verified: true,
  },
  
  // ========================================
  // FOOD & DELIVERY - Verified Working
  // ========================================
  {
    domain: 'hellofresh.fr',
    name: 'HelloFresh FR',
    couponParam: '?c={code}',
    checkoutUrl: 'https://www.hellofresh.fr/plans',
    affiliateNetwork: 'awin',
    affiliateMerchantId: '15325',
    verified: true,
  },
  {
    domain: 'hellofresh.de',
    name: 'HelloFresh DE',
    couponParam: '?c={code}',
    affiliateNetwork: 'awin',
    verified: true,
  },
  {
    domain: 'uber.com',
    name: 'Uber',
    couponParam: '?promo={code}',
    verified: true,
  },
  {
    domain: 'deliveroo.fr',
    name: 'Deliveroo FR',
    couponParam: '?promo_code={code}',
    affiliateNetwork: 'awin',
    verified: true,
  },
  
  // ========================================
  // SHOPIFY STORES (Generic pattern)
  // Many Shopify stores support: /discount/{code}
  // ========================================
  {
    domain: 'allbirds.com',
    name: 'Allbirds',
    couponParam: '/discount/{code}',
    verified: true,
  },
  {
    domain: 'brooklinen.com',
    name: 'Brooklinen',
    couponParam: '/discount/{code}',
    verified: true,
  },
  {
    domain: 'chubbiesshorts.com',
    name: 'Chubbies',
    couponParam: '/discount/{code}',
    verified: true,
  },
  
  // ========================================
  // E-COMMERCE - URL Params Don't Work
  // But we include them for reference
  // ========================================
  {
    domain: 'amazon.fr',
    name: 'Amazon FR',
    couponParam: undefined, // Amazon doesn't support URL params for coupons
    affiliateNetwork: 'amazon',
    verified: false,
  },
  {
    domain: 'zalando.fr',
    name: 'Zalando FR',
    couponParam: undefined, // No URL param support
    affiliateNetwork: 'awin',
    affiliateMerchantId: '14339',
    verified: false,
  },
  {
    domain: 'nike.com',
    name: 'Nike',
    couponParam: undefined, // No URL param support
    affiliateNetwork: 'awin',
    affiliateMerchantId: '19908',
    verified: false,
  },
  {
    domain: 'hm.com',
    name: 'H&M',
    couponParam: undefined, // No URL param support
    affiliateNetwork: 'awin',
    affiliateMerchantId: '14340',
    verified: false,
  },
  {
    domain: 'adidas.com',
    name: 'Adidas',
    couponParam: undefined, // No URL param support
    affiliateNetwork: 'awin',
    affiliateMerchantId: '10341',
    verified: false,
  },
];

/**
 * Get merchant config by domain
 */
export function getMerchantConfig(domain: string): MerchantUrlConfig | undefined {
  const normalizedDomain = domain.replace('www.', '').toLowerCase();
  
  return MERCHANTS_WITH_URL_PARAMS.find(m => 
    normalizedDomain.includes(m.domain) || m.domain.includes(normalizedDomain)
  );
}

/**
 * Generate URL with coupon code for a merchant
 */
export function generateMerchantUrlWithCoupon(
  domain: string,
  code: string
): { url: string; codeInUrl: boolean } {
  const config = getMerchantConfig(domain);
  
  if (!config) {
    // Unknown merchant, return basic URL
    return {
      url: `https://${domain}`,
      codeInUrl: false,
    };
  }
  
  // If merchant supports URL params and we have a param format
  if (config.couponParam && config.verified) {
    const baseUrl = config.checkoutUrl || `https://${config.domain}`;
    
    // Handle /discount/{code} format (Shopify)
    if (config.couponParam.startsWith('/discount/')) {
      return {
        url: `https://${config.domain}/discount/${code}`,
        codeInUrl: true,
      };
    }
    
    // Handle ?param={code} format
    const urlWithCode = baseUrl + config.couponParam.replace('{code}', code);
    return {
      url: urlWithCode,
      codeInUrl: true,
    };
  }
  
  // No URL param support
  return {
    url: config.checkoutUrl || `https://${config.domain}`,
    codeInUrl: false,
  };
}

/**
 * Check if a merchant supports URL coupon params
 */
export function supportsCouponInUrl(domain: string): boolean {
  const config = getMerchantConfig(domain);
  return !!(config?.couponParam && config?.verified);
}

export default {
  MERCHANTS_WITH_URL_PARAMS,
  getMerchantConfig,
  generateMerchantUrlWithCoupon,
  supportsCouponInUrl,
};























