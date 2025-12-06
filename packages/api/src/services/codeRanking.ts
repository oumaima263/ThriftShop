/**
 * Code Ranking Service
 * 
 * IMPORTANT: DealDrop ranks codes by USER BENEFIT, not affiliate commission.
 * This is a core principle of our transparency commitment.
 * 
 * Ranking factors (in order of importance):
 * 1. Success Rate (from user feedback) - 35%
 * 2. Discount Value (actual savings) - 25%
 * 3. Freshness (recent codes prioritized) - 20%
 * 4. Verification Status (tested codes) - 15%
 * 5. Popularity (click/copy rate) - 5%
 * 
 * NOTE: Affiliate status is NEVER a ranking factor.
 */

import { prisma } from '@dealdrop/database';

// Extended type for codes with related data from Prisma queries
// Using 'any' for flexibility with Prisma's dynamic return types
type CodeWithMetrics = {
  id: string;
  code: string;
  discountType: string;
  discountValue: number;
  currency?: string | null;
  minPurchase?: number | null;
  maxDiscount?: number | null;
  successRate: number;
  qualityScore: number;
  verificationStatus: string;
  clickCount: number;
  copyCount: number;
  viewCount: number;
  publishedAt: Date | null;
  discoveredAt: Date;
  validUntil: Date | null;
  validFrom?: Date | null;
  isExclusive: boolean;
  isStackable?: boolean;
  isFirstTimeOnly?: boolean;
  requiresAccount?: boolean;
  description?: string | null;
  terms?: string | null;
  source?: string;
  sourceInfluencer?: string | null;
  sourcePlatform?: string | null;
  lastVerified?: Date | null;
  feedback?: Array<{ worked: boolean; createdAt?: Date }>;
  merchant?: {
    id?: string;
    name?: string;
    slug?: string;
    domain?: string;
    logo?: string | null;
    hasAffiliateProgram?: boolean;
  };
  _count?: {
    feedback?: number;
    usages?: number;
  };
  [key: string]: unknown; // Allow additional properties from Prisma
};

// Ranking weights - NOT including affiliate status
const WEIGHTS = {
  SUCCESS_RATE: 0.35,      // Most important: Does the code work?
  DISCOUNT_VALUE: 0.25,    // Second: How much do users save?
  FRESHNESS: 0.20,         // Third: Is it recent/likely valid?
  VERIFICATION: 0.15,      // Fourth: Have we verified it?
  POPULARITY: 0.05,        // Fifth: Do users like it?
};

/**
 * Calculate quality score for a code
 * This score determines ranking position
 */
export async function calculateQualityScore(codeId: string): Promise<number> {
  const code = await prisma.promoCode.findUnique({
    where: { id: codeId },
    include: {
      feedback: {
        select: { worked: true },
        take: 100,
      },
    },
  });

  if (!code) return 0;

  let score = 0;

  // 1. Success Rate (0-35 points)
  // Based on actual user feedback, not affiliate potential
  const successScore = code.successRate * 100 * WEIGHTS.SUCCESS_RATE;
  score += successScore;

  // 2. Discount Value (0-25 points)
  // Higher discounts = more user benefit
  let discountScore = 0;
  if (code.discountType === 'PERCENTAGE') {
    // 50%+ gets max points
    discountScore = Math.min(code.discountValue, 50) / 50 * 100;
  } else if (code.discountType === 'FIXED_AMOUNT') {
    // €50+ gets max points
    discountScore = Math.min(code.discountValue, 50) / 50 * 100;
  } else if (code.discountType === 'FREE_SHIPPING') {
    discountScore = 60; // Free shipping is valuable
  } else if (code.discountType === 'FREE_GIFT') {
    discountScore = 50;
  }
  score += discountScore * WEIGHTS.DISCOUNT_VALUE;

  // 3. Freshness (0-20 points)
  // Recent codes are more likely to be valid
  const publishDate = code.publishedAt || code.discoveredAt;
  const daysSincePublish = Math.floor(
    (Date.now() - new Date(publishDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  
  let freshnessScore = 100;
  if (daysSincePublish > 30) freshnessScore = 20;
  else if (daysSincePublish > 14) freshnessScore = 50;
  else if (daysSincePublish > 7) freshnessScore = 70;
  else if (daysSincePublish > 3) freshnessScore = 85;
  
  // Bonus for expiring soon (urgency)
  if (code.validUntil) {
    const hoursUntilExpiry = (new Date(code.validUntil).getTime() - Date.now()) / (1000 * 60 * 60);
    if (hoursUntilExpiry > 0 && hoursUntilExpiry < 24) {
      freshnessScore = Math.min(freshnessScore + 20, 100); // Boost expiring codes
    }
  }
  
  score += freshnessScore * WEIGHTS.FRESHNESS;

  // 4. Verification Status (0-15 points)
  let verificationScore = 0;
  switch (code.verificationStatus) {
    case 'VERIFIED':
      verificationScore = 100;
      break;
    case 'PARTIAL':
      verificationScore = 70;
      break;
    case 'CONDITIONAL':
      verificationScore = 60;
      break;
    case 'PENDING':
      verificationScore = 40;
      break;
    case 'EXPIRED':
    case 'INVALID':
      verificationScore = 0;
      break;
  }
  score += verificationScore * WEIGHTS.VERIFICATION;

  // 5. Popularity (0-5 points)
  // Based on user engagement
  const totalEngagement = code.clickCount + code.copyCount;
  const viewToEngagement = code.viewCount > 0 
    ? totalEngagement / code.viewCount 
    : 0;
  const popularityScore = Math.min(viewToEngagement * 200, 100);
  score += popularityScore * WEIGHTS.POPULARITY;

  // Bonus for exclusive codes (users get something special)
  if (code.isExclusive) {
    score += 5;
  }

  // Cap at 100
  return Math.min(Math.round(score), 100);
}

/**
 * Sort codes by user benefit
 * Affiliate status is NEVER considered
 */
export function sortCodesByUserBenefit(
  codes: CodeWithMetrics[],
  sortBy: string = 'quality'
): CodeWithMetrics[] {
  const sorted = [...codes];

  switch (sortBy) {
    case 'quality':
      // Primary sort: quality score (user benefit)
      sorted.sort((a, b) => b.qualityScore - a.qualityScore);
      break;
    
    case 'newest':
      // Sort by discovery/publish date
      sorted.sort((a, b) => {
        const dateA = new Date(a.publishedAt || a.discoveredAt).getTime();
        const dateB = new Date(b.publishedAt || b.discoveredAt).getTime();
        return dateB - dateA;
      });
      break;
    
    case 'discount':
      // Sort by discount value (highest savings first)
      sorted.sort((a, b) => {
        // Normalize discount values for comparison
        const valueA = normalizeDiscount(a);
        const valueB = normalizeDiscount(b);
        return valueB - valueA;
      });
      break;
    
    case 'popularity':
      // Sort by user engagement
      sorted.sort((a, b) => {
        const engagementA = a.clickCount + a.copyCount;
        const engagementB = b.clickCount + b.copyCount;
        return engagementB - engagementA;
      });
      break;
    
    case 'success':
      // Sort by success rate
      sorted.sort((a, b) => b.successRate - a.successRate);
      break;
    
    default:
      sorted.sort((a, b) => b.qualityScore - a.qualityScore);
  }

  return sorted;
}

/**
 * Normalize discount for comparison
 */
function normalizeDiscount(code: CodeWithMetrics): number {
  switch (code.discountType) {
    case 'PERCENTAGE':
      return code.discountValue;
    case 'FIXED_AMOUNT':
      // Assume average order of €100
      return code.discountValue; 
    case 'FREE_SHIPPING':
      return 10; // Estimated value
    case 'FREE_GIFT':
      return 15; // Estimated value
    default:
      return code.discountValue;
  }
}

/**
 * Get ranking explanation for transparency
 */
export function getRankingExplanation(): object {
  return {
    title: 'How DealDrop Ranks Codes',
    description: 'We rank codes based on USER BENEFIT, not how much we earn.',
    factors: [
      {
        name: 'Success Rate',
        weight: '35%',
        description: 'How often the code works, based on real user feedback',
      },
      {
        name: 'Discount Value',
        weight: '25%',
        description: 'How much money you actually save',
      },
      {
        name: 'Freshness',
        weight: '20%',
        description: 'Recent codes are more likely to be valid',
      },
      {
        name: 'Verification',
        weight: '15%',
        description: 'Whether we\'ve tested and verified the code works',
      },
      {
        name: 'Popularity',
        weight: '5%',
        description: 'How many other shoppers have used it',
      },
    ],
    notAFactor: [
      'Affiliate commission amount',
      'Whether we earn money from the code',
      'Payment from merchants',
    ],
    commitment: 'Many of our codes are non-affiliate links, shared purely because they benefit you.',
  };
}


