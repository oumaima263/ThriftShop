/**
 * Keyboard Sync Service
 * 
 * Syncs promo codes to the iOS Custom Keyboard Extension via App Groups.
 * This allows the keyboard to suggest codes when user is in promo code fields.
 */

import { Platform, NativeModules } from 'react-native';

// Types
interface CachedCode {
  code: string;
  discount: string;
  merchant: string;
  successRate: number;
}

interface CodeUsage {
  code: string;
  timestamp: number;
  merchant: string;
}

// App Group identifier (must match Xcode config)
const APP_GROUP = 'group.me.thriftshop.app';

// Native module for App Group access (implemented in Swift)
const { AppGroupStorage } = NativeModules;

/**
 * Sync codes to keyboard extension
 * Called after fetching codes from API
 */
export async function syncCodesToKeyboard(codes: CachedCode[]): Promise<boolean> {
  if (Platform.OS !== 'ios') {
    return false;
  }

  try {
    if (!AppGroupStorage) {
      console.warn('AppGroupStorage native module not available');
      return false;
    }

    // Convert to JSON and save to App Group
    const codesJson = JSON.stringify(codes);
    await AppGroupStorage.setItem('cachedCodes', codesJson, APP_GROUP);
    
    console.log(`Synced ${codes.length} codes to keyboard extension`);
    return true;
  } catch (error) {
    console.error('Failed to sync codes to keyboard:', error);
    return false;
  }
}

/**
 * Get code usage history from keyboard
 * Useful for analytics and tracking affiliate conversions
 */
export async function getKeyboardCodeUsage(): Promise<CodeUsage[]> {
  if (Platform.OS !== 'ios') {
    return [];
  }

  try {
    if (!AppGroupStorage) {
      return [];
    }

    const usageJson = await AppGroupStorage.getItem('codeUsageHistory', APP_GROUP);
    if (!usageJson) {
      return [];
    }

    return JSON.parse(usageJson);
  } catch (error) {
    console.error('Failed to get keyboard usage:', error);
    return [];
  }
}

/**
 * Clear keyboard code usage history
 */
export async function clearKeyboardUsageHistory(): Promise<boolean> {
  if (Platform.OS !== 'ios') {
    return false;
  }

  try {
    if (!AppGroupStorage) {
      return false;
    }

    await AppGroupStorage.removeItem('codeUsageHistory', APP_GROUP);
    return true;
  } catch (error) {
    console.error('Failed to clear keyboard usage:', error);
    return false;
  }
}

/**
 * Check if keyboard extension is enabled
 */
export async function isKeyboardEnabled(): Promise<boolean> {
  if (Platform.OS !== 'ios') {
    return false;
  }

  try {
    if (!AppGroupStorage) {
      return false;
    }

    // Check for a flag set by the keyboard when it's used
    const lastUsed = await AppGroupStorage.getItem('keyboardLastUsed', APP_GROUP);
    if (!lastUsed) {
      return false;
    }

    // Consider enabled if used in the last 7 days
    const lastUsedTime = parseInt(lastUsed, 10);
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    return lastUsedTime > sevenDaysAgo;
  } catch {
    return false;
  }
}

/**
 * Format codes for keyboard (simplified structure)
 */
export function formatCodesForKeyboard(codes: any[]): CachedCode[] {
  return codes.map(code => ({
    code: code.code,
    discount: formatDiscount(code.discountType, code.discountValue),
    merchant: code.merchant?.domain || 'unknown',
    successRate: Math.round((code.successRate || 0.8) * 100),
  }));
}

function formatDiscount(type: string, value: number): string {
  switch (type) {
    case 'PERCENTAGE':
      return `${value}%`;
    case 'FIXED_AMOUNT':
      return `${value}€`;
    case 'FREE_SHIPPING':
      return 'Livraison gratuite';
    default:
      return `${value}`;
  }
}

export default {
  syncCodesToKeyboard,
  getKeyboardCodeUsage,
  clearKeyboardUsageHistory,
  isKeyboardEnabled,
  formatCodesForKeyboard,
};























