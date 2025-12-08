import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';

interface Store {
  id: string;
  name: string;
  slug: string;
  domain: string;
  codesCount: number;
  logo: string;
}

export default function StoresScreen() {
  const { t } = useTranslation();
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStores() {
      try {
        const response = await fetch('https://api.thriftshop.me/api/merchants?limit=100');
        const data = await response.json();
        
        if (data.success && data.data) {
          setStores(data.data.map((m: any) => ({
            id: m.id,
            name: m.name,
            slug: m.slug,
            domain: m.domain,
            codesCount: m.codesCount || 0,
            logo: m.logo || `https://logo.clearbit.com/${m.domain}`,
          })));
        }
      } catch (error) {
        console.error('Failed to fetch stores:', error);
        setStores([]);
      } finally {
        setLoading(false);
      }
    }
    
    fetchStores();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>{t('common.loading')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={stores}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <Link href={`/store/${item.slug}`} asChild>
            <TouchableOpacity style={styles.storeCard}>
              <Image source={{ uri: item.logo }} style={styles.storeLogo} />
              <Text style={styles.storeName}>{item.name}</Text>
              <Text style={styles.codesCount}>
                {item.codesCount} {t('common.codes')}
              </Text>
            </TouchableOpacity>
          </Link>
        )}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyText}>{t('common.noStores') || 'No stores available'}</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    color: '#94a3b8',
    marginTop: 12,
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: 16,
  },
  list: {
    padding: 16,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  storeCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 20,
    width: '48%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  storeLogo: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#334155',
    marginBottom: 12,
  },
  storeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  codesCount: {
    fontSize: 13,
    color: '#6366f1',
    marginTop: 4,
  },
});






