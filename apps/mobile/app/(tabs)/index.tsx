import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Linking,
} from 'react-native';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import type { PromoCode, Merchant } from '@dealdrop/shared';
import { formatDiscount } from '@dealdrop/shared';
import { fetchFeaturedCodes } from '../../src/services/api';

// UI states
type LoadState = 'idle' | 'loading' | 'error';

export default function HomeScreen() {
  const { t } = useTranslation();
  const [refreshing, setRefreshing] = useState(false);
  const [codes, setCodes] = useState<(PromoCode & { merchant: Merchant })[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadCodes = async () => {
    try {
      setLoadState('loading');
      // Sort by success rate first, then quality (to prioritize high success rate codes)
      const { codes: fetched } = await fetchFeaturedCodes({ limit: 10, sortBy: 'success' });
      // Further sort: exclusive codes with high success rate first
      const sorted = (fetched ?? []).sort((a, b) => {
        // Exclusive codes with high success rate get priority
        if (a.isExclusive && !b.isExclusive && a.successRate >= 0.7) return -1;
        if (!a.isExclusive && b.isExclusive && b.successRate >= 0.7) return 1;
        // Then sort by success rate
        if (b.successRate !== a.successRate) return b.successRate - a.successRate;
        // Then by quality score
        return (b.qualityScore || 0) - (a.qualityScore || 0);
      });
      setCodes(sorted);
      setLoadState('idle');
    } catch (error) {
      console.error('Failed to load codes', error);
      setLoadState('error');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCodes();
    setRefreshing(false);
  };

  useEffect(() => {
    loadCodes();
  }, []);

  const [affiliateLinks, setAffiliateLinks] = useState<Record<string, string>>({});
  const [showAffiliateMessage, setShowAffiliateMessage] = useState<Record<string, boolean>>({});

  const copyCode = async (code: PromoCode) => {
    await Clipboard.setStringAsync(code.code);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopiedId(code.id);
    setTimeout(() => setCopiedId(null), 2000);
    
    // ✅ NOUVEAU : Utiliser système intelligent (Alternative 4 + 6)
    // Check user settings (Alternative 6) - stored in AsyncStorage
    // For now, default to true (can be added to settings later)
    const supportThriftShop = true; // TODO: Read from AsyncStorage
    
    if (!supportThriftShop) {
      return; // User disabled
    }
    
    // Récupérer lien d'affiliation
    if (!affiliateLinks[code.id]) {
      try {
        const domain = code.merchant?.domain || '';
        const response = await fetch(
          `https://api.thriftshop.me/api/affiliate/auto-apply/${domain}?codeId=${code.id}`
        );
        const data = await response.json();
        
        if (data.success && data.data?.trackingUrl) {
          setAffiliateLinks(prev => ({
            ...prev,
            [code.id]: data.data.trackingUrl,
          }));
          
          // Alternative 4 : Afficher message contextuel (plus transparent)
          setShowAffiliateMessage(prev => ({
            ...prev,
            [code.id]: true,
          }));
          
          // Auto-hide after 30 seconds
          setTimeout(() => {
            setShowAffiliateMessage(prev => ({
              ...prev,
              [code.id]: false,
            }));
          }, 30000);
        }
      } catch (error) {
        console.warn('Failed to get affiliate link:', error);
      }
    } else {
      // Réafficher le message si déjà chargé
      setShowAffiliateMessage(prev => ({
        ...prev,
        [code.id]: true,
      }));
    }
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
            style={[
              styles.codeCard,
              code.isExclusive && styles.codeCardExclusive,
              code.successRate >= 0.8 && styles.codeCardHighSuccess,
            ]}
            onPress={() => copyCode(code)}
            activeOpacity={0.7}
          >
            <View style={styles.codeHeader}>
              <Image
                source={{ uri: code.merchant?.logo }}
                style={styles.merchantLogo}
              />
              <View style={styles.merchantInfo}>
                <View style={styles.merchantNameRow}>
                  <Text style={styles.merchantName}>{code.merchant?.name}</Text>
                  {code.isExclusive && (
                    <View style={styles.exclusiveBadge}>
                      <Text style={styles.exclusiveText}>⭐ EXCLUSIVE</Text>
                    </View>
                  )}
                </View>
                <View style={styles.sourceRow}>
                  <Text style={styles.sourceIcon}>{getSourceIcon(code.source)}</Text>
                  {code.sourceInfluencer && (
                    <Text style={styles.sourceText}>{code.sourceInfluencer}</Text>
                  )}
                </View>
              </View>
              {/* Success rate badge */}
              {code.successRate >= 0.8 && (
                <View style={styles.highSuccessBadge}>
                  <Text style={styles.highSuccessText}>
                    {Math.round(code.successRate * 100)}% ✓
                  </Text>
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
            
            {/* Alternative 4 : Message contextuel (plus transparent) */}
            {showAffiliateMessage[code.id] && affiliateLinks[code.id] && (
              <View style={styles.affiliateMessage}>
                <Text style={styles.affiliateMessageIcon}>💚</Text>
                <View style={styles.affiliateMessageText}>
                  <Text style={styles.affiliateMessageTitle}>Soutenez ThriftShop</Text>
                  <Text style={styles.affiliateMessageSubtitle}>
                    en passant par notre lien affilié, aucun changement pour vous
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.affiliateMessageButton}
                  onPress={() => {
                    Linking.openURL(affiliateLinks[code.id]);
                    setShowAffiliateMessage(prev => ({
                      ...prev,
                      [code.id]: false,
                    }));
                  }}
                >
                  <Text style={styles.affiliateMessageButtonText}>Finaliser ici</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.affiliateMessageClose}
                  onPress={() => {
                    setShowAffiliateMessage(prev => ({
                      ...prev,
                      [code.id]: false,
                    }));
                  }}
                >
                  <Text style={styles.affiliateMessageCloseText}>×</Text>
                </TouchableOpacity>
              </View>
            )}

            {code.description && (
              <Text style={styles.codeDescription}>{code.description}</Text>
            )}

            <View style={styles.codeFooter}>
              <View style={styles.successRateContainer}>
                <View style={styles.successRateBar}>
                  <View 
                    style={[
                      styles.successRateFill, 
                      { width: `${Math.min(code.successRate * 100, 100)}%` },
                      code.successRate >= 0.8 && styles.successRateFillHigh
                    ]} 
                  />
                </View>
                <Text style={[
                  styles.successRate,
                  code.successRate >= 0.8 && styles.successRateHigh
                ]}>
                  {Math.round(code.successRate * 100)}% {t('common.successRate')}
                </Text>
              </View>
              <Text style={styles.usageCount}>
                {code.successCount.toLocaleString()} {t('common.uses')}
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        {loadState === 'loading' && codes.length === 0 && (
          <Text style={styles.loading}>{t('common.loading')}</Text>
        )}
        {loadState === 'error' && codes.length === 0 && (
          <Text style={styles.error}>{t('common.error')}</Text>
        )}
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
  codeCardExclusive: {
    borderColor: '#f59e0b',
    borderWidth: 2,
    backgroundColor: '#1a1a2e',
  },
  codeCardHighSuccess: {
    borderColor: '#10b981',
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
  merchantNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  exclusiveBadge: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  exclusiveText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#fff',
  },
  highSuccessBadge: {
    backgroundColor: '#10b981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  highSuccessText: {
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
  affiliateMessage: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f0f9ff',
    borderLeftWidth: 4,
    borderLeftColor: '#8B5CF6',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  affiliateMessageIcon: {
    fontSize: 20,
  },
  affiliateMessageText: {
    flex: 1,
    minWidth: 200,
  },
  affiliateMessageTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e3a8a',
    marginBottom: 2,
  },
  affiliateMessageSubtitle: {
    fontSize: 12,
    color: '#3b82f6',
  },
  affiliateMessageButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  affiliateMessageButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  affiliateMessageClose: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  affiliateMessageCloseText: {
    fontSize: 20,
    color: '#64748b',
  },
  affiliateMessage: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f0f9ff',
    borderLeftWidth: 4,
    borderLeftColor: '#8B5CF6',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  affiliateMessageIcon: {
    fontSize: 20,
  },
  affiliateMessageText: {
    flex: 1,
  },
  affiliateMessageTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e3a8a',
    marginBottom: 2,
  },
  affiliateMessageSubtitle: {
    fontSize: 12,
    color: '#3b82f6',
  },
  affiliateMessageButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  affiliateMessageButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  affiliateMessageClose: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  affiliateMessageCloseText: {
    fontSize: 20,
    color: '#64748b',
  },
  codeDescription: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 8,
  },
  codeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  successRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  successRateBar: {
    width: 60,
    height: 4,
    backgroundColor: '#334155',
    borderRadius: 2,
    overflow: 'hidden',
  },
  successRateFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 2,
  },
  successRateFillHigh: {
    backgroundColor: '#22c55e',
  },
  successRate: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '600',
  },
  successRateHigh: {
    color: '#22c55e',
    fontWeight: '700',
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




