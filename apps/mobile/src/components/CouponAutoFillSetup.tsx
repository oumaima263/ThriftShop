/**
 * CouponAutoFillSetup Component
 * 
 * UI component for enabling and managing the auto-fill service.
 * Shows service status and allows users to:
 * - Enable the accessibility service
 * - View/select available coupons
 * - See auto-fill history
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import { CouponAutoFiller, CouponData, ServiceStatus } from '../native/CouponAutoFiller';

interface Props {
  onStatusChange?: (isEnabled: boolean) => void;
}

export function CouponAutoFillSetup({ onStatusChange }: Props) {
  const [status, setStatus] = useState<ServiceStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState<CouponData[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Load service status
  const checkStatus = useCallback(async () => {
    try {
      const serviceStatus = await CouponAutoFiller.getServiceStatus();
      setStatus(serviceStatus);
      onStatusChange?.(serviceStatus.isEnabled);
      
      // Load available coupons if service is enabled
      if (serviceStatus.isEnabled) {
        const availableCoupons = await CouponAutoFiller.getAvailableCoupons();
        setCoupons(availableCoupons);
        const selected = availableCoupons.findIndex(c => c.isSelected);
        if (selected >= 0) setSelectedIndex(selected);
      }
    } catch (error) {
      console.error('Failed to check status:', error);
    } finally {
      setLoading(false);
    }
  }, [onStatusChange]);

  useEffect(() => {
    checkStatus();
    
    // Re-check when app comes to foreground
    const interval = setInterval(checkStatus, 5000);
    return () => clearInterval(interval);
  }, [checkStatus]);

  // Enable service
  const handleEnableService = async () => {
    try {
      setLoading(true);
      const alreadyEnabled = await CouponAutoFiller.enableService();
      
      if (alreadyEnabled) {
        Alert.alert('Already Enabled', 'Auto-fill is already active!');
      } else {
        Alert.alert(
          'Enable Auto-Fill',
          CouponAutoFiller.getEnableInstructions(),
          [{ text: 'OK', onPress: () => checkStatus() }]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open settings');
    } finally {
      setLoading(false);
    }
  };

  // Select a coupon
  const handleSelectCoupon = async (index: number) => {
    try {
      await CouponAutoFiller.selectCoupon(index);
      setSelectedIndex(index);
      
      // Update local state
      setCoupons(prev => prev.map((c, i) => ({
        ...c,
        isSelected: i === index,
      })));
    } catch (error) {
      Alert.alert('Error', 'Failed to select coupon');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#A855F7" />
        <Text style={styles.loadingText}>Checking auto-fill status...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Status Card */}
      <View style={styles.card}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusIcon}>
            {status?.isEnabled ? '✅' : '⚙️'}
          </Text>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>
              {status?.isEnabled ? 'Auto-Fill Active' : 'Auto-Fill Disabled'}
            </Text>
            <Text style={styles.statusMessage}>{status?.message}</Text>
          </View>
        </View>

        {!status?.isEnabled && (
          <TouchableOpacity
            style={styles.enableButton}
            onPress={handleEnableService}
          >
            <Text style={styles.enableButtonText}>
              🚀 Enable Auto-Fill
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Privacy Notice */}
      <View style={styles.privacyCard}>
        <Text style={styles.privacyTitle}>🔒 Privacy Promise</Text>
        <Text style={styles.privacyText}>
          ThriftShop only looks for coupon fields.{'\n'}
          We <Text style={styles.bold}>NEVER</Text> read passwords, payment info, or personal messages.
        </Text>
      </View>

      {/* Available Coupons */}
      {status?.isEnabled && coupons.length > 0 && (
        <View style={styles.couponsSection}>
          <Text style={styles.sectionTitle}>
            🎫 Available Coupons ({coupons.length})
          </Text>
          <Text style={styles.sectionSubtitle}>
            Tap to select which coupon to auto-apply
          </Text>

          {coupons.map((coupon, index) => (
            <TouchableOpacity
              key={coupon.code}
              style={[
                styles.couponCard,
                index === selectedIndex && styles.couponCardSelected,
              ]}
              onPress={() => handleSelectCoupon(index)}
            >
              {/* Selection indicator */}
              <View style={[
                styles.radioOuter,
                index === selectedIndex && styles.radioOuterSelected,
              ]}>
                {index === selectedIndex && <View style={styles.radioInner} />}
              </View>

              {/* Coupon info */}
              <View style={styles.couponInfo}>
                <View style={styles.couponHeader}>
                  <Text style={styles.couponCode}>{coupon.code}</Text>
                  <View style={styles.successBadge}>
                    <Text style={styles.successText}>
                      {Math.round(coupon.successRate * 100)}% success
                    </Text>
                  </View>
                </View>
                
                <Text style={styles.couponDiscount}>
                  {CouponAutoFiller.formatDiscount(coupon)}
                </Text>
                
                {coupon.description && (
                  <Text style={styles.couponDescription}>
                    {coupon.description}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* No coupons message */}
      {status?.isEnabled && coupons.length === 0 && (
        <View style={styles.emptyCoupons}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>
            No coupons loaded yet.{'\n'}
            They'll appear when you visit a store!
          </Text>
        </View>
      )}

      {/* How it works */}
      <View style={styles.howItWorks}>
        <Text style={styles.howItWorksTitle}>How Auto-Fill Works</Text>
        <View style={styles.step}>
          <Text style={styles.stepNumber}>1</Text>
          <Text style={styles.stepText}>Shop on any app with a promo code field</Text>
        </View>
        <View style={styles.step}>
          <Text style={styles.stepNumber}>2</Text>
          <Text style={styles.stepText}>ThriftShop detects the coupon field</Text>
        </View>
        <View style={styles.step}>
          <Text style={styles.stepNumber}>3</Text>
          <Text style={styles.stepText}>We auto-fill the best available code</Text>
        </View>
        <View style={styles.step}>
          <Text style={styles.stepNumber}>4</Text>
          <Text style={styles.stepText}>You save money! 💰</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingText: {
    color: '#888',
    marginTop: 12,
    textAlign: 'center',
  },
  
  // Card
  card: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  statusMessage: {
    color: '#888',
    fontSize: 14,
    marginTop: 4,
  },
  
  // Enable button
  enableButton: {
    backgroundColor: '#A855F7',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 20,
    alignItems: 'center',
  },
  enableButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  
  // Privacy
  privacyCard: {
    backgroundColor: '#1A2A1A',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2A4A2A',
  },
  privacyTitle: {
    color: '#4ADE80',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  privacyText: {
    color: '#888',
    fontSize: 13,
    lineHeight: 20,
  },
  bold: {
    fontWeight: '700',
    color: '#4ADE80',
  },
  
  // Coupons section
  couponsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  sectionSubtitle: {
    color: '#888',
    fontSize: 13,
    marginBottom: 16,
  },
  
  // Coupon card
  couponCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#2A2A2A',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  couponCardSelected: {
    borderColor: '#A855F7',
    backgroundColor: '#1A1525',
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#444',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  radioOuterSelected: {
    borderColor: '#A855F7',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#A855F7',
  },
  couponInfo: {
    flex: 1,
  },
  couponHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  couponCode: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  successBadge: {
    backgroundColor: '#22C55E20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  successText: {
    color: '#22C55E',
    fontSize: 12,
    fontWeight: '600',
  },
  couponDiscount: {
    color: '#A855F7',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  couponDescription: {
    color: '#888',
    fontSize: 13,
  },
  
  // Empty state
  emptyCoupons: {
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
  },
  
  // How it works
  howItWorks: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  howItWorksTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#A855F720',
    color: '#A855F7',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 28,
    marginRight: 12,
  },
  stepText: {
    color: '#CCC',
    fontSize: 14,
    flex: 1,
  },
});

export default CouponAutoFillSetup;
























