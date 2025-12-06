'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// Categories will show real counts from API
const CATEGORIES = [
  { name: 'Mode', icon: '👗', slug: 'fashion', color: 'from-pink-500 to-rose-500' },
  { name: 'Tech', icon: '📱', slug: 'electronics', color: 'from-blue-500 to-cyan-500' },
  { name: 'Food & Livraison', icon: '🍕', slug: 'food', color: 'from-orange-500 to-amber-500' },
  { name: 'Voyage', icon: '✈️', slug: 'travel', color: 'from-sky-500 to-indigo-500' },
  { name: 'Beauté', icon: '💄', slug: 'beauty', color: 'from-purple-500 to-pink-500' },
  { name: 'Sport', icon: '⚽', slug: 'sports', color: 'from-green-500 to-emerald-500' },
  { name: 'Maison', icon: '🏠', slug: 'home', color: 'from-teal-500 to-cyan-500' },
  { name: 'Gaming', icon: '🎮', slug: 'gaming', color: 'from-violet-500 to-purple-500' },
];

export function Categories() {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    // Fetch real counts from API when available
    async function fetchCounts() {
      try {
        const res = await fetch('/api/categories/counts');
        if (res.ok) {
          const data = await res.json();
          setCounts(data);
        }
      } catch {
        // API not ready yet
      }
    }
    fetchCounts();
  }, []);

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Parcourir par Catégorie
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Trouvez des codes pour vos boutiques préférées
          </p>
        </div>

        {/* Categories grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map((category, index) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="card p-6 text-center group hover:scale-105 transition-all stagger-item"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${category.color} mb-4 group-hover:scale-110 transition-transform`}>
                <span className="text-3xl">{category.icon}</span>
              </div>
              <h3 className="font-semibold text-lg mb-1">{category.name}</h3>
              <p className="text-sm text-gray-500">
                {counts[category.slug] !== undefined 
                  ? `${counts[category.slug]} codes` 
                  : 'Chargement...'
                }
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}



