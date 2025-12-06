import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';

const MOCK_STORES = [
  { id: '1', name: 'Zalando', slug: 'zalando', domain: 'zalando.com', codesCount: 12, logo: 'https://logo.clearbit.com/zalando.com' },
  { id: '2', name: 'ASOS', slug: 'asos', domain: 'asos.com', codesCount: 8, logo: 'https://logo.clearbit.com/asos.com' },
  { id: '3', name: 'Nike', slug: 'nike', domain: 'nike.com', codesCount: 15, logo: 'https://logo.clearbit.com/nike.com' },
  { id: '4', name: 'Adidas', slug: 'adidas', domain: 'adidas.com', codesCount: 9, logo: 'https://logo.clearbit.com/adidas.com' },
  { id: '5', name: 'Amazon', slug: 'amazon', domain: 'amazon.com', codesCount: 25, logo: 'https://logo.clearbit.com/amazon.com' },
  { id: '6', name: 'H&M', slug: 'hm', domain: 'hm.com', codesCount: 7, logo: 'https://logo.clearbit.com/hm.com' },
];

export default function StoresScreen() {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <FlatList
        data={MOCK_STORES}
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
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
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



