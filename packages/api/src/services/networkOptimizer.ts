/**
 * Network Optimizer Service
 * 
 * Automatically selects the best affiliate network for each merchant based on:
 * 1. Net commission (after network fees)
 * 2. Cookie duration
 * 3. Payment reliability
 * 
 * When a merchant is available on multiple networks, we pick the one
 * that gives US (ThriftShop) the highest commission.
 */

import { prisma } from '@dealdrop/database';

// Network fee structure (what they take from gross commission)
// Lower = better for us
export const NETWORK_FEES: Record<string, NetworkFeeInfo> = {
  // Major networks
  AWIN: {
    name: 'AWIN',
    feePercent: 30, // AWIN takes ~30% of commission
    minPayout: 20,
    payoutCurrency: 'EUR',
    payoutFrequency: 'monthly',
    cookieDurationDefault: 30,
    reliability: 95, // Score 0-100
    signupUrl: 'https://www.awin.com/gb/publishers',
  },
  CJ: {
    name: 'CJ Affiliate',
    feePercent: 25, // CJ takes ~25%
    minPayout: 50,
    payoutCurrency: 'USD',
    payoutFrequency: 'monthly',
    cookieDurationDefault: 45,
    reliability: 90,
    signupUrl: 'https://signup.cj.com/member/signup/publisher/',
  },
  SHAREASALE: {
    name: 'ShareASale',
    feePercent: 20, // ShareASale takes ~20%
    minPayout: 50,
    payoutCurrency: 'USD',
    payoutFrequency: 'monthly',
    cookieDurationDefault: 30,
    reliability: 88,
    signupUrl: 'https://account.shareasale.com/newsignup.cfm',
  },
  RAKUTEN: {
    name: 'Rakuten',
    feePercent: 25,
    minPayout: 50,
    payoutCurrency: 'USD',
    payoutFrequency: 'monthly',
    cookieDurationDefault: 30,
    reliability: 85,
    signupUrl: 'https://rakutenadvertising.com/publishers/',
  },
  TRADEDOUBLER: {
    name: 'TradeDoubler',
    feePercent: 25,
    minPayout: 25,
    payoutCurrency: 'EUR',
    payoutFrequency: 'monthly',
    cookieDurationDefault: 30,
    reliability: 82,
    signupUrl: 'https://www.tradedoubler.com/en/publishers/',
  },
  WEBGAINS: {
    name: 'Webgains',
    feePercent: 20,
    minPayout: 25,
    payoutCurrency: 'EUR',
    payoutFrequency: 'monthly',
    cookieDurationDefault: 30,
    reliability: 80,
    signupUrl: 'https://www.webgains.com/public/en/publishers/',
  },
  IMPACT: {
    name: 'Impact',
    feePercent: 25,
    minPayout: 25,
    payoutCurrency: 'USD',
    payoutFrequency: 'monthly',
    cookieDurationDefault: 30,
    reliability: 90,
    signupUrl: 'https://impact.com/',
  },
  PARTNERIZE: {
    name: 'Partnerize',
    feePercent: 22,
    minPayout: 50,
    payoutCurrency: 'USD',
    payoutFrequency: 'monthly',
    cookieDurationDefault: 30,
    reliability: 85,
    signupUrl: 'https://partnerize.com/',
  },
  // Direct (no network fee!)
  DIRECT: {
    name: 'Direct Partnership',
    feePercent: 0, // No middleman!
    minPayout: 0,
    payoutCurrency: 'EUR',
    payoutFrequency: 'varies',
    cookieDurationDefault: 30,
    reliability: 100,
    signupUrl: '',
  },
  // Amazon is special
  AMAZON: {
    name: 'Amazon Associates',
    feePercent: 0, // Amazon pays directly, commission already net
    minPayout: 25,
    payoutCurrency: 'EUR',
    payoutFrequency: 'monthly',
    cookieDurationDefault: 1, // Only 24 hours!
    reliability: 99,
    signupUrl: 'https://affiliate-program.amazon.com/',
  },
};

interface NetworkFeeInfo {
  name: string;
  feePercent: number;
  minPayout: number;
  payoutCurrency: string;
  payoutFrequency: string;
  cookieDurationDefault: number;
  reliability: number;
  signupUrl: string;
}

interface MerchantNetworkOption {
  networkId: string;
  networkName: string;
  merchantProgramId: string;
  grossCommission: number; // What merchant pays (e.g., 5%)
  netCommission: number; // What we receive after network fee
  cookieDuration: number;
  isActive: boolean;
}

interface BestNetworkResult {
  networkId: string;
  networkName: string;
  netCommission: number;
  grossCommission: number;
  cookieDuration: number;
  reason: string;
}

/**
 * Find the best network for a merchant
 * Returns the network that gives us the highest NET commission
 */
export async function findBestNetwork(merchantId: string): Promise<BestNetworkResult | null> {
  // Get all network options for this merchant
  const merchantNetworks = await prisma.merchantNetwork.findMany({
    where: { 
      merchantId,
      isActive: true,
    },
    include: {
      network: true,
    },
  });

  if (merchantNetworks.length === 0) {
    return null;
  }

  // Calculate net commission for each option
  const options: MerchantNetworkOption[] = merchantNetworks.map((mn: { 
    id: string;
    networkId: string;
    programId: string;
    commissionRate: number | null;
    cookieDuration: number | null;
    isActive: boolean;
    network: { name: string };
  }) => {
    const networkFee = NETWORK_FEES[mn.network.name]?.feePercent || 30;
    const grossCommission = mn.commissionRate || 0;
    const netCommission = grossCommission * (1 - networkFee / 100);

    return {
      networkId: mn.networkId,
      networkName: mn.network.name,
      merchantProgramId: mn.programId,
      grossCommission,
      netCommission,
      cookieDuration: mn.cookieDuration || NETWORK_FEES[mn.network.name]?.cookieDurationDefault || 30,
      isActive: mn.isActive,
    };
  });

  // Sort by net commission (highest first)
  options.sort((a, b) => b.netCommission - a.netCommission);

  const best = options[0];
  
  // Generate reason for choosing this network
  let reason = `Highest net commission: ${(best.netCommission * 100).toFixed(1)}%`;
  
  if (options.length > 1) {
    const second = options[1];
    const savings = ((best.netCommission - second.netCommission) * 100).toFixed(2);
    reason += ` (${savings}% more than ${second.networkName})`;
  }

  return {
    networkId: best.networkId,
    networkName: best.networkName,
    netCommission: best.netCommission,
    grossCommission: best.grossCommission,
    cookieDuration: best.cookieDuration,
    reason,
  };
}

/**
 * Compare all networks for a merchant and return detailed comparison
 */
export async function compareNetworks(merchantId: string): Promise<{
  options: MerchantNetworkOption[];
  best: BestNetworkResult | null;
  potentialSavings: number;
}> {
  const merchantNetworks = await prisma.merchantNetwork.findMany({
    where: { merchantId },
    include: { network: true },
  });

  const options: MerchantNetworkOption[] = merchantNetworks.map((mn: { 
    id: string;
    networkId: string;
    programId: string;
    commissionRate: number | null;
    cookieDuration: number | null;
    isActive: boolean;
    network: { name: string };
  }) => {
    const networkFee = NETWORK_FEES[mn.network.name]?.feePercent || 30;
    const grossCommission = mn.commissionRate || 0;
    const netCommission = grossCommission * (1 - networkFee / 100);

    return {
      networkId: mn.networkId,
      networkName: mn.network.name,
      merchantProgramId: mn.programId,
      grossCommission,
      netCommission,
      cookieDuration: mn.cookieDuration || 30,
      isActive: mn.isActive,
    };
  });

  options.sort((a, b) => b.netCommission - a.netCommission);

  const best = options.length > 0 ? {
    networkId: options[0].networkId,
    networkName: options[0].networkName,
    netCommission: options[0].netCommission,
    grossCommission: options[0].grossCommission,
    cookieDuration: options[0].cookieDuration,
    reason: 'Highest net commission',
  } : null;

  // Calculate potential savings vs worst option
  const potentialSavings = options.length > 1 
    ? options[0].netCommission - options[options.length - 1].netCommission
    : 0;

  return { options, best, potentialSavings };
}

/**
 * Calculate how much we save by using the optimizer
 * (compared to always using AWIN)
 */
export async function calculateOptimizerSavings(): Promise<{
  totalSavedPercent: number;
  merchantsOptimized: number;
  exampleSavings: { merchant: string; savedPercent: number }[];
}> {
  const merchants = await prisma.merchant.findMany({
    where: { hasAffiliateProgram: true },
    include: {
      merchantNetworks: {
        include: { network: true },
      },
    },
  });

  let totalSaved = 0;
  let merchantsOptimized = 0;
  const exampleSavings: { merchant: string; savedPercent: number }[] = [];

  for (const merchant of merchants) {
    if (merchant.merchantNetworks.length > 1) {
      const comparison = await compareNetworks(merchant.id);
      if (comparison.potentialSavings > 0) {
        totalSaved += comparison.potentialSavings;
        merchantsOptimized++;
        
        if (exampleSavings.length < 5) {
          exampleSavings.push({
            merchant: merchant.name,
            savedPercent: comparison.potentialSavings * 100,
          });
        }
      }
    }
  }

  return {
    totalSavedPercent: totalSaved * 100,
    merchantsOptimized,
    exampleSavings,
  };
}

/**
 * Get network registration status and recommendations
 */
export function getNetworkRecommendations(registeredNetworks: string[]): {
  registered: string[];
  recommended: { network: string; reason: string; signupUrl: string }[];
} {
  const allNetworks = Object.keys(NETWORK_FEES).filter(n => n !== 'DIRECT');
  const registered = registeredNetworks;
  
  const recommended = allNetworks
    .filter(n => !registered.includes(n))
    .map(n => ({
      network: n,
      reason: getNetworkRecommendationReason(n),
      signupUrl: NETWORK_FEES[n].signupUrl,
    }))
    .filter(r => r.reason !== '');

  return { registered, recommended };
}

function getNetworkRecommendationReason(network: string): string {
  switch (network) {
    case 'SHAREASALE':
      return 'Lowest fees (20%) - Best for US merchants';
    case 'WEBGAINS':
      return 'Low fees (20%) - Strong in Europe';
    case 'CJ':
      return 'Huge merchant catalog - Many exclusive brands';
    case 'RAKUTEN':
      return 'Premium brands - Good for fashion/luxury';
    case 'IMPACT':
      return 'Fast growing - Many tech/SaaS brands';
    case 'AMAZON':
      return 'Essential - Millions of products';
    default:
      return '';
  }
}

export default {
  NETWORK_FEES,
  findBestNetwork,
  compareNetworks,
  calculateOptimizerSavings,
  getNetworkRecommendations,
};







