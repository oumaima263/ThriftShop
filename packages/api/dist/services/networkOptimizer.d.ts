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
export declare const NETWORK_FEES: Record<string, NetworkFeeInfo>;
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
    grossCommission: number;
    netCommission: number;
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
export declare function findBestNetwork(merchantId: string): Promise<BestNetworkResult | null>;
/**
 * Compare all networks for a merchant and return detailed comparison
 */
export declare function compareNetworks(merchantId: string): Promise<{
    options: MerchantNetworkOption[];
    best: BestNetworkResult | null;
    potentialSavings: number;
}>;
/**
 * Calculate how much we save by using the optimizer
 * (compared to always using AWIN)
 */
export declare function calculateOptimizerSavings(): Promise<{
    totalSavedPercent: number;
    merchantsOptimized: number;
    exampleSavings: {
        merchant: string;
        savedPercent: number;
    }[];
}>;
/**
 * Get network registration status and recommendations
 */
export declare function getNetworkRecommendations(registeredNetworks: string[]): {
    registered: string[];
    recommended: {
        network: string;
        reason: string;
        signupUrl: string;
    }[];
};
declare const _default: {
    NETWORK_FEES: Record<string, NetworkFeeInfo>;
    findBestNetwork: typeof findBestNetwork;
    compareNetworks: typeof compareNetworks;
    calculateOptimizerSavings: typeof calculateOptimizerSavings;
    getNetworkRecommendations: typeof getNetworkRecommendations;
};
export default _default;
//# sourceMappingURL=networkOptimizer.d.ts.map