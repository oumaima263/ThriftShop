import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import type { PromoCode, Merchant } from '@dealdrop/shared';
import { formatDiscount } from '@dealdrop/shared';

// Mock data for now - will be replaced with API calls
const MOCK_FEATURED_CODES: (PromoCode & { merchant: Merchant })[] = [
  {
    id: '1',
    code: 'SAVE20',
    merchantId: 'm1',
    merchant: {
      id: 'm1',
      name: 'Zalando',
      slug: 'zalando',
      domain: 'zalando.com',
      logo: 'https://logo.clearbit.com/zalando.com',
      categoryId: 'c1',
      countries: ['DE', 'FR', 'IT', 'ES'],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    discountType: 'PERCENTAGE',
    discountValue: 20,
    isActive: true,
    source: 'YOUTUBE',
    sourceInfluencer: '@fashionista',
    verificationStatus: 'VERIFIED',
    successCount: 1250,
    failCount: 45,
    successRate: 0.96,
    isExclusive: true,
    isStackable: false,
    description: '20% off first order',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    code: 'FREESHIP',
    merchantId: 'm2',
    merchant: {
      id: 'm2',
      name: 'ASOS',
      slug: 'asos',
      domain: 'asos.com',
      logo: 'https://logo.clearbit.com/asos.com',
      categoryId: 'c1',
      countries: ['GB', 'FR', 'DE'],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    discountType: 'FREE_SHIPPING',
    discountValue: 0,
    isActive: true,
    source: 'PARTNERSHIP',
    verificationStatus: 'VERIFIED',
    successCount: 890,
    failCount: 12,
    successRate: 0.99,
    isExclusive: false,
    isStackable: true,
    description: 'Free shipping on all orders',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    code: 'WINTER25',
    merchantId: 'm3',
    merchant: {
      id: 'm3',
      name: 'Nike',
      slug: 'nike',
      domain: 'nike.com',
      logo: 'https://logo.clearbit.com/nike.com',
      categoryId: 'c2',
      countries: ['FR', 'DE', 'ES', 'IT', 'NL'],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    discountType: 'PERCENTAGE',
    discountValue: 25,
    isActive: true,
    source: 'TIKTOK',
    sourceInfluencer: '@sneakerhead',
    verificationStatus: 'VERIFIED',
    successCount: 2100,
    failCount: 150,
    successRate: 0.93,
    isExclusive: true,
    isStackable: false,
    description: 'Winter sale extra 25% off',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default function HomeScreen() {
  const { t } = useTranslation();
  const [refreshing, setRefreshing] = useState(false);
  const [codes, setCodes] = useState(MOCK_FEATURED_CODES);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: Fetch fresh codes from API
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const copyCode = async (code: PromoCode) => {
    await Clipboard.setStringAsync(code.code);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopiedId(code.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'YOUTUBE': return '📺';
      case 'TIKTOK': return '🎵';
      case 'INSTAGRAM': return '📷';
      case 'PARTNERSHIP': return '🤝';
      default: return '🏷️';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#6366f1"
        />
      }
    >
      {/* Hero Section */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>{t('home.welcome')}</Text>
        <Text style={styles.heroSubtitle}>{t('home.subtitle')}</Text>
        
        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>€0.00</Text>
            <Text style={styles.statLabel}>{t('home.saved')}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>{t('home.codesUsed')}</Text>
          </View>
        </View>
      </View>

      {/* Featured Codes */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('home.featuredCodes')}</Text>
          <Link href="/stores" asChild>
            <TouchableOpacity>
              <Text style={styles.seeAll}>{t('common.seeAll')}</Text>
            </TouchableOpacity>
          </Link>
        </View>

        {codes.map((code) => (
          <TouchableOpacity
            key={code.id}
            style={styles.codeCard}
            onPress={() => copyCode(code)}
            activeOpacity={0.7}
          >
            <View style={styles.codeHeader}>
              <Image
                source={{ uri: code.merchant?.logo }}
                style={styles.merchantLogo}
              />
              <View style={styles.merchantInfo}>
                <Text style={styles.merchantName}>{code.merchant?.name}</Text>
                <View style={styles.sourceRow}>
                  <Text style={styles.sourceIcon}>{getSourceIcon(code.source)}</Text>
                  {code.sourceInfluencer && (
                    <Text style={styles.sourceText}>{code.sourceInfluencer}</Text>
                  )}
                </View>
              </View>
              {code.isExclusive && (
                <View style={styles.exclusiveBadge}>
                  <Text style={styles.exclusiveText}>EXCLUSIVE</Text>
                </View>
              )}
            </View>

            <View style={styles.codeBody}>
              <View style={styles.codeValue}>
                <Text style={styles.codeText}>{code.code}</Text>
                <Text style={styles.discountText}>{formatDiscount(code)}</Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.copyButton,
                  copiedId === code.id && styles.copyButtonCopied,
                ]}
                onPress={() => copyCode(code)}
              >
                <Text style={styles.copyButtonText}>
                  {copiedId === code.id ? '✓' : t('common.copy')}
                </Text>
              </TouchableOpacity>
            </View>

            {code.description && (
              <Text style={styles.codeDescription}>{code.description}</Text>
            )}

            <View style={styles.codeFooter}>
              <Text style={styles.successRate}>
                {Math.round(code.successRate * 100)}% {t('common.successRate')}
              </Text>
              <Text style={styles.usageCount}>
                {code.successCount.toLocaleString()} {t('common.uses')}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Categories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('home.categories')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['Fashion', 'Electronics', 'Food', 'Travel', 'Beauty'].map((cat) => (
            <TouchableOpacity key={cat} style={styles.categoryCard}>
              <Text style={styles.categoryIcon}>
                {cat === 'Fashion' ? '👗' : 
                 cat === 'Electronics' ? '📱' :
                 cat === 'Food' ? '🍕' :
                 cat === 'Travel' ? '✈️' : '💄'}
              </Text>
              <Text style={styles.categoryName}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  content: {
    paddingBottom: 32,
  },
  hero: {
    padding: 20,
    paddingTop: 12,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#94a3b8',
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#6366f1',
  },
  statLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  section: {
    padding: 20,
    paddingTop: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  seeAll: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '600',
  },
  codeCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  codeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  merchantLogo: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#334155',
  },
  merchantInfo: {
    flex: 1,
    marginLeft: 12,
  },
  merchantName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  sourceIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  sourceText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  exclusiveBadge: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  exclusiveText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  codeBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  codeValue: {
    flex: 1,
  },
  codeText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6366f1',
    fontFamily: 'monospace',
  },
  discountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
    marginTop: 2,
  },
  copyButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  copyButtonCopied: {
    backgroundColor: '#10b981',
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  codeDescription: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 8,
  },
  codeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  successRate: {
    fontSize: 12,
    color: '#10b981',
  },
  usageCount: {
    fontSize: 12,
    color: '#94a3b8',
  },
  categoryCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 100,
    borderWidth: 1,
    borderColor: '#334155',
  },
  categoryIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
});



