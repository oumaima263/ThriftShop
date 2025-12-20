'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink, Search } from 'lucide-react';

interface Store {
  id: string;
  name: string;
  domain: string;
  logo: string;
  codesCount: number;
}

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchStores() {
      try {
        const response = await fetch('/api/merchants?limit=1000');
        const data = await response.json();
        
        if (data.success && data.data?.merchants) {
          setStores(data.data.merchants.map((m: any) => ({
            id: m.id,
            name: m.name,
            domain: m.domain,
            logo: m.logo || `https://logo.clearbit.com/${m.domain}`,
            codesCount: m.codesCount || 0,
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

  const filteredStores = stores.filter(store =>
    store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    store.domain.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-4 bg-gradient-to-r from-brand-purple to-brand-teal bg-clip-text text-transparent">
            Tous les Marchands
          </h1>
          <p className="text-gray-400 text-lg">
            Découvrez tous nos partenaires et leurs codes promo
          </p>
        </div>

        {/* Search */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher un marchand..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-surface border border-dark-border rounded-xl px-12 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-brand-purple transition"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin text-4xl mb-4">⏳</div>
            <p className="text-gray-400">Chargement des marchands...</p>
          </div>
        )}

        {/* Stores Grid */}
        {!loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredStores.map((store) => (
              <Link
                key={store.id}
                href={`/codes?merchant=${store.domain}`}
                className="bg-dark-surface border border-dark-border rounded-xl p-4 hover:border-brand-purple transition-all hover:scale-105"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-lg bg-white p-2 mb-3 flex items-center justify-center">
                    <Image
                      src={store.logo}
                      alt={store.name}
                      width={48}
                      height={48}
                      className="rounded-lg object-contain"
                    />
                  </div>
                  <h3 className="font-semibold text-sm mb-1 truncate w-full">{store.name}</h3>
                  <p className="text-xs text-gray-400">{store.codesCount} codes</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredStores.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400">Aucun marchand trouvé</p>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}

















