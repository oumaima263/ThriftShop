/**
 * CouponAutoFiller - React Native Bridge
 * 
 * Cross-platform interface to native accessibility services.
 * - Android: Uses AccessibilityService
 * - iOS: Uses Safari Web Extension
 */

import { NativeModules, Platform, NativeEventEmitter, EmitterSubscription } from 'react-native';

// Types
export interface CouponData {
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING' | 'UNKNOWN';
  discountValue: number;
  successRate: number;
  index?: number;
  isSelected?: boolean;
}

export interface ServiceStatus {
  isEnabled: boolean;
  isRunning: boolean;
  message: string;
}

export interface CouponAppliedEvent {
  code: string;
  success: boolean;
  timestamp: number;
}

export interface CouponFieldDetectedEvent {
  packageName: string;
  availableCoupons: number;
}

// Native Module
const { CouponAutoFiller: NativeCouponAutoFiller } = NativeModules;

// Event Emitter
const eventEmitter = NativeCouponAutoFiller 
  ? new NativeEventEmitter(NativeCouponAutoFiller)
  : null;

/**
 * CouponAutoFiller API
 */
export const CouponAutoFiller = {
  // ================================================================
  // SERVICE CONTROL
  // ================================================================

  /**
   * Enable the auto-fill service
   * Opens system settings where user must manually enable
   * 
   * @returns Promise<boolean> - true if already enabled, false if settings opened
   */
  enableService: async (): Promise<boolean> => {
    if (!NativeCouponAutoFiller) {
      console.warn('CouponAutoFiller: Native module not available');
      return false;
    }
    return NativeCouponAutoFiller.enableService();
  },

  /**
   * Check if the service is enabled in system settings
   */
  isServiceEnabled: async (): Promise<boolean> => {
    if (!NativeCouponAutoFiller) return false;
    return NativeCouponAutoFiller.isServiceEnabled();
  },

  /**
   * Check if the service is actively running
   */
  isServiceRunning: async (): Promise<boolean> => {
    if (!NativeCouponAutoFiller) return false;
    return NativeCouponAutoFiller.isServiceRunning();
  },

  /**
   * Get detailed service status
   */
  getServiceStatus: async (): Promise<ServiceStatus> => {
    if (!NativeCouponAutoFiller) {
      return {
        isEnabled: false,
        isRunning: false,
        message: 'Native module not available',
      };
    }
    return NativeCouponAutoFiller.getServiceStatus();
  },

  // ================================================================
  // COUPON MANAGEMENT
  // ================================================================

  /**
   * Set a single active coupon code
   */
  setActiveCoupon: async (code: string): Promise<boolean> => {
    if (!NativeCouponAutoFiller) return false;
    return NativeCouponAutoFiller.setActiveCoupon(code);
  },

  /**
   * Set multiple coupons for user selection
   */
  setAvailableCoupons: async (coupons: CouponData[]): Promise<number> => {
    if (!NativeCouponAutoFiller) return 0;
    return NativeCouponAutoFiller.setAvailableCoupons(coupons);
  },

  /**
   * Select which coupon to use (by index)
   */
  selectCoupon: async (index: number): Promise<boolean> => {
    if (!NativeCouponAutoFiller) return false;
    return NativeCouponAutoFiller.selectCoupon(index);
  },

  /**
   * Get the currently selected coupon
   */
  getSelectedCoupon: async (): Promise<CouponData | null> => {
    if (!NativeCouponAutoFiller) return null;
    return NativeCouponAutoFiller.getSelectedCoupon();
  },

  /**
   * Get all available coupons
   */
  getAvailableCoupons: async (): Promise<CouponData[]> => {
    if (!NativeCouponAutoFiller) return [];
    return NativeCouponAutoFiller.getAvailableCoupons();
  },

  /**
   * Clear all coupons
   */
  clearCoupons: async (): Promise<boolean> => {
    if (!NativeCouponAutoFiller) return false;
    return NativeCouponAutoFiller.clearCoupons();
  },

  // ================================================================
  // EVENTS
  // ================================================================

  /**
   * Subscribe to coupon applied events
   */
  onCouponApplied: (callback: (event: CouponAppliedEvent) => void): EmitterSubscription | null => {
    if (!eventEmitter) return null;
    return eventEmitter.addListener('onCouponApplied', callback);
  },

  /**
   * Subscribe to coupon field detected events
   */
  onCouponFieldDetected: (callback: (event: CouponFieldDetectedEvent) => void): EmitterSubscription | null => {
    if (!eventEmitter) return null;
    return eventEmitter.addListener('onCouponFieldDetected', callback);
  },

  // ================================================================
  // UTILITIES
  // ================================================================

  /**
   * Check if running on supported platform
   */
  isSupported: (): boolean => {
    return Platform.OS === 'android' || Platform.OS === 'ios';
  },

  /**
   * Get platform-specific instructions
   */
  getEnableInstructions: (): string => {
    if (Platform.OS === 'android') {
      return 'To enable auto-fill:\n1. Tap "Enable Auto-Fill"\n2. Find "ThriftShop" in the list\n3. Toggle it ON\n4. Tap "Allow" to confirm';
    } else if (Platform.OS === 'ios') {
      return 'To enable auto-fill:\n1. Open Safari Settings\n2. Go to Extensions\n3. Enable "ThriftShop"\n4. Allow on all websites';
    }
    return 'Auto-fill is not supported on this platform.';
  },

  /**
   * Format discount for display
   */
  formatDiscount: (coupon: CouponData): string => {
    switch (coupon.discountType) {
      case 'PERCENTAGE':
        return `${coupon.discountValue}% off`;
      case 'FIXED_AMOUNT':
        return `€${coupon.discountValue} off`;
      case 'FREE_SHIPPING':
        return 'Free shipping';
      default:
        return coupon.description || coupon.code;
    }
  },
};

export default CouponAutoFiller;
























