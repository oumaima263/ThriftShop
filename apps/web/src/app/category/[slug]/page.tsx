'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

// Category metadata
const CATEGORIES: Record<string, { name: string; icon: string; color: string }> = {
  fashion: { name: 'Mode', icon: '👗', color: 'from-pink-500 to-rose-500' },
  electronics: { name: 'Tech', icon: '📱', color: 'from-blue-500 to-cyan-500' },
  food: { name: 'Food & Livraison', icon: '🍕', color: 'from-orange-500 to-amber-500' },
  travel: { name: 'Voyage', icon: '✈️', color: 'from-sky-500 to-indigo-500' },
  beauty: { name: 'Beauté', icon: '💄', color: 'from-purple-500 to-pink-500' },
  sports: { name: 'Sport', icon: '⚽', color: 'from-green-500 to-emerald-500' },
  home: { name: 'Maison', icon: '🏠', color: 'from-teal-500 to-cyan-500' },
  gaming: { name: 'Gaming', icon: '🎮', color: 'from-violet-500 to-purple-500' },
};

interface Code {
  id: string;
  code: string;
  description: string;
  discount: string;
  merchant: { name: string; logo?: string };
  successRate: number;
  expiresAt?: string;
}

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const category = CATEGORIES[slug];
  
  const [codes, setCodes] = useState<Code[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCodes() {
      try {
        setLoading(true);
        const res = await fetch(`/api/codes?category=${slug}`);
        if (res.ok) {
          const data = await res.json();
          setCodes(data.codes || data || []);
        } else {
          setError('Failed to load codes');
        }
      } catch {
        setError('Connection error');
      } finally {
        setLoading(false);
      }
    }
    
    if (slug) {
      fetchCodes();
    }
  }, [slug]);

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Category Not Found</h1>
          <Link href="/categories" className="text-brand-purple hover:underline">
            ← Back to Categories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/categories" className="text-gray-400 hover:text-white text-sm mb-4 inline-block">
            ← Toutes les catégories
          </Link>
          <div className="flex items-center gap-4">
            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${category.color}`}>
              <span className="text-3xl">{category.icon}</span>
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">{category.name}</h1>
              <p className="text-gray-400">
                {loading ? 'Chargement...' : `${codes.length} codes disponibles`}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="h-6 bg-dark-surface rounded mb-3" />
                <div className="h-4 bg-dark-surface rounded w-2/3 mb-2" />
                <div className="h-4 bg-dark-surface rounded w-1/2" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-400">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 text-brand-purple hover:underline"
            >
              Réessayer
            </button>
          </div>
        )}

        {!loading && !error && codes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">Aucun code disponible pour cette catégorie</p>
            <Link href="/categories" className="mt-4 text-brand-purple hover:underline inline-block">
              Voir d'autres catégories
            </Link>
          </div>
        )}

        {!loading && !error && codes.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {codes.map((code) => (
              <div key={code.id} className="card p-6 hover:border-brand-purple transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{code.merchant?.name || 'Merchant'}</h3>
                    <p className="text-brand-purple font-bold">{code.discount}</p>
                  </div>
                  {code.successRate && (
                    <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full">
                      {code.successRate}% success
                    </span>
                  )}
                </div>
                <p className="text-gray-400 text-sm mb-4">{code.description}</p>
                <div className="flex items-center gap-2">
                  <code className="bg-dark-surface px-3 py-2 rounded text-sm font-mono flex-1">
                    {code.code}
                  </code>
                  <button 
                    onClick={() => navigator.clipboard.writeText(code.code)}
                    className="btn-primary px-4 py-2 text-sm"
                  >
                    Copier
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
