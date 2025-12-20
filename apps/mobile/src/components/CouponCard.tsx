/**
 * CouponCard Component
 * 
 * Displays a coupon with:
 * - Merchant info
 * - Code & discount
 * - Copy button
 * - Shop Now button (with affiliate tracking)
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { openShopLink, supportsCouponInUrl } from '../services/affiliateService';

interface CouponCardProps {
  id: string;
  code: string;
  merchant: {
    name: string;
    domain: string;
    logo?: string;
  };
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING';
  discountValue: number;
  description: string;
  successRate?: number;
  expiresIn?: string;
}

export function CouponCard({
  code,
  merchant,
  discountType,
  discountValue,
  description,
  successRate,
  expiresIn,
}: CouponCardProps) {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const formatDiscount = () => {
    switch (discountType) {
      case 'PERCENTAGE':
        return `${discountValue}%`;
      case 'FIXED_AMOUNT':
        return `${discountValue}€`;
      case 'FREE_SHIPPING':
        return '🚚';
      default:
        return discountValue;
    }
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(code);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShop = async () => {
    setLoading(true);
    
    try {
      // Check if code will be in URL
      const codeInUrl = supportsCouponInUrl(merchant.domain);
      
      if (!codeInUrl) {
        // Show info that code is copied
        Alert.alert(
          '📋 Code copié!',
          `Le code ${code} a été copié. Collez-le au moment du paiement.`,
          [{ text: 'Continuer', onPress: () => {} }]
        );
      }
      
      // Open shop with affiliate link
      await openShopLink(merchant.domain, code, {
        useInAppBrowser: true,
        trackClick: true,
      });
      
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'ouvrir le site');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.merchantInfo}>
          {merchant.logo ? (
            <Image
              source={{ uri: merchant.logo }}
              style={styles.logo}
              resizeMode="contain"
            />
          ) : (
            <View style={[styles.logo, styles.logoPlaceholder]}>
              <Text style={styles.logoText}>{merchant.name[0]}</Text>
            </View>
          )}
          <View>
            <Text style={styles.merchantName}>{merchant.name}</Text>
            {successRate && (
              <Text style={styles.successRate}>
                ✓ {Math.round(successRate * 100)}% succès
              </Text>
            )}
          </View>
        </View>
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>{formatDiscount()}</Text>
        </View>
      </View>

      {/* Code */}
      <View style={styles.codeContainer}>
        <Text style={styles.code}>{code}</Text>
        <TouchableOpacity
          style={[styles.copyButton, copied && styles.copyButtonSuccess]}
          onPress={handleCopy}
        >
          <Text style={styles.copyButtonText}>
            {copied ? '✓' : '📋'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Description */}
      <Text style={styles.description}>{description}</Text>

      {/* Footer */}
      <View style={styles.footer}>
        {expiresIn && (
          <Text style={styles.expires}>⏱ {expiresIn}</Text>
        )}
        
        {/* Shop Now Button */}
        <TouchableOpacity
          style={[styles.shopButton, loading && styles.shopButtonDisabled]}
          onPress={handleShop}
          disabled={loading}
        >
          <Text style={styles.shopButtonText}>
            {loading ? '...' : '🛒 Shop Now'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Affiliate disclosure */}
      <Text style={styles.disclosure}>
        💜 Lien affilié - Pas de frais en plus pour vous
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  merchantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  logoPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  merchantName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  successRate: {
    fontSize: 12,
    color: '#10B981',
    marginTop: 2,
  },
  discountBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  discountText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  code: {
    flex: 1,
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#8B5CF6',
    letterSpacing: 1,
  },
  copyButton: {
    backgroundColor: '#374151',
    padding: 10,
    borderRadius: 8,
  },
  copyButtonSuccess: {
    backgroundColor: '#10B981',
  },
  copyButtonText: {
    fontSize: 18,
  },
  description: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expires: {
    fontSize: 13,
    color: '#F59E0B',
  },
  shopButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  shopButtonDisabled: {
    opacity: 0.6,
  },
  shopButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  disclosure: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 12,
  },
});

export default CouponCard;























