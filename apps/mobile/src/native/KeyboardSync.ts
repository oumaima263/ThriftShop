/**
 * KeyboardSync - React Native Bridge
 * 
 * Syncs promo codes to the custom keyboard on Android and iOS.
 * The keyboard can then suggest codes when user is in a promo code field.
 */

import { NativeModules, Platform } from 'react-native';

// Types
export interface CachedCode {
  code: string;
  discount: string;
  merchant: string;
  successRate: number;
}

export interface UsageEntry {
  code: string;
  merchant: string;
  timestamp: number;
}

// Native modules
const { KeyboardSync: AndroidKeyboardSync } = NativeModules;
const { AppGroupStorage: iOSAppGroupStorage } = NativeModules;

const IOS_APP_GROUP = 'group.me.thriftshop.app';

/**
 * Sync codes to the custom keyboard
 * Works on both Android and iOS
 */
export async function syncCodesToKeyboard(codes: CachedCode[]): Promise<number> {
  try {
    if (Platform.OS === 'android') {
      if (!AndroidKeyboardSync) {
        console.warn('KeyboardSync native module not available');
        return 0;
      }
      return await AndroidKeyboardSync.syncCodes(codes);
    } else if (Platform.OS === 'ios') {
      if (!iOSAppGroupStorage) {
        console.warn('AppGroupStorage native module not available');
        return 0;
      }
      const codesJson = JSON.stringify(codes);
      await iOSAppGroupStorage.setItem('cachedCodes', codesJson, IOS_APP_GROUP);
      return codes.length;
    }
    return 0;
  } catch (error) {
    console.error('Error syncing codes to keyboard:', error);
    return 0;
  }
}

/**
 * Get codes currently cached in the keyboard
 */
export async function getCachedCodes(): Promise<CachedCode[]> {
  try {
    if (Platform.OS === 'android') {
      if (!AndroidKeyboardSync) return [];
      const json = await AndroidKeyboardSync.getCachedCodes();
      return JSON.parse(json);
    } else if (Platform.OS === 'ios') {
      if (!iOSAppGroupStorage) return [];
      const json = await iOSAppGroupStorage.getItem('cachedCodes', IOS_APP_GROUP);
      return json ? JSON.parse(json) : [];
    }
    return [];
  } catch (error) {
    console.error('Error getting cached codes:', error);
    return [];
  }
}

/**
 * Get keyboard usage history
 * Returns codes that were inserted via the keyboard
 */
export async function getKeyboardUsageHistory(): Promise<UsageEntry[]> {
  try {
    if (Platform.OS === 'android') {
      if (!AndroidKeyboardSync) return [];
      const json = await AndroidKeyboardSync.getUsageHistory();
      return JSON.parse(json);
    } else if (Platform.OS === 'ios') {
      if (!iOSAppGroupStorage) return [];
      const json = await iOSAppGroupStorage.getItem('codeUsageHistory', IOS_APP_GROUP);
      return json ? JSON.parse(json) : [];
    }
    return [];
  } catch (error) {
    console.error('Error getting usage history:', error);
    return [];
  }
}

/**
 * Clear keyboard usage history
 */
export async function clearKeyboardUsageHistory(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      if (!AndroidKeyboardSync) return false;
      return await AndroidKeyboardSync.clearUsageHistory();
    } else if (Platform.OS === 'ios') {
      if (!iOSAppGroupStorage) return false;
      await iOSAppGroupStorage.removeItem('codeUsageHistory', IOS_APP_GROUP);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error clearing usage history:', error);
    return false;
  }
}

/**
 * Check if the custom keyboard is enabled in system settings
 */
export async function isKeyboardEnabled(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      if (!AndroidKeyboardSync) return false;
      return await AndroidKeyboardSync.isKeyboardEnabled();
    } else if (Platform.OS === 'ios') {
      // iOS doesn't have a direct API to check this
      // We use a heuristic based on last usage
      if (!iOSAppGroupStorage) return false;
      const lastUsed = await iOSAppGroupStorage.getItem('keyboardLastUsed', IOS_APP_GROUP);
      if (!lastUsed) return false;
      const lastUsedTime = parseInt(lastUsed, 10);
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      return lastUsedTime > sevenDaysAgo;
    }
    return false;
  } catch (error) {
    return false;
  }
}

/**
 * Open keyboard settings to enable our keyboard
 */
export async function openKeyboardSettings(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      if (!AndroidKeyboardSync) return false;
      return await AndroidKeyboardSync.openKeyboardSettings();
    } else if (Platform.OS === 'ios') {
      // On iOS, we need to use Linking to open Settings
      const { Linking } = require('react-native');
      await Linking.openURL('app-settings:');
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error opening keyboard settings:', error);
    return false;
  }
}

/**
 * Get platform-specific instructions for enabling the keyboard
 */
export function getKeyboardEnableInstructions(): string {
  if (Platform.OS === 'android') {
    return `Pour activer le clavier ThriftShop:
1. Appuyez sur "Activer le clavier"
2. Trouvez "ThriftShop Codes" dans la liste
3. Activez-le
4. Confirmez l'activation

Ensuite, pour utiliser le clavier:
1. Ouvrez une app shopping (Amazon, Zalando...)
2. Touchez un champ "code promo"
3. Maintenez la barre d'espace et choisissez "ThriftShop"
4. Touchez un code pour l'insérer!`;
  } else if (Platform.OS === 'ios') {
    return `Pour activer le clavier ThriftShop:
1. Allez dans Réglages > Général > Clavier > Claviers
2. Appuyez sur "Ajouter un clavier"
3. Sélectionnez "ThriftShop Codes"
4. Autorisez "Accès complet" pour les suggestions

Ensuite, pour utiliser le clavier:
1. Ouvrez une app shopping (Amazon, Zalando...)
2. Touchez un champ "code promo"
3. Appuyez sur le globe 🌐 et choisissez "ThriftShop"
4. Touchez un code pour l'insérer!`;
  }
  return 'Clavier non disponible sur cette plateforme.';
}

/**
 * Format codes for keyboard storage
 * Call this before syncing to ensure proper format
 */
export function formatCodesForKeyboard(codes: any[]): CachedCode[] {
  return codes.map(code => ({
    code: code.code || '',
    discount: formatDiscount(code.discountType, code.discountValue),
    merchant: code.merchant?.domain || code.merchantDomain || '',
    successRate: Math.round((code.successRate || 0.8) * 100),
  }));
}

function formatDiscount(type?: string, value?: number): string {
  if (!type || value === undefined) return '';
  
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

export const KeyboardSync = {
  syncCodesToKeyboard,
  getCachedCodes,
  getKeyboardUsageHistory,
  clearKeyboardUsageHistory,
  isKeyboardEnabled,
  openKeyboardSettings,
  getKeyboardEnableInstructions,
  formatCodesForKeyboard,
};

export default KeyboardSync;























