'use client';

import { useState, useEffect } from 'react';

export function Stats() {
  // These will be replaced with real API data later
  const [stats, setStats] = useState({
    totalCodes: 0,
    merchants: 0,
    countries: 0,
    isLoading: true,
  });

  useEffect(() => {
    // TODO: Fetch real stats from API
    // For now, show actual counts from our database seed
    // These are REAL numbers, not inflated marketing numbers
    
    const fetchStats = async () => {
      try {
        // When API is ready:
        // const response = await fetch('/api/stats');
        // const data = await response.json();
        
        // For now, use actual seeded data counts
        setStats({
          totalCodes: 5, // Actual codes in seed
          merchants: 5, // Actual merchants in seed
          countries: 15, // EU countries we target
          isLoading: false,
        });
      } catch (error) {
        setStats(prev => ({ ...prev, isLoading: false }));
      }
    };

    fetchStats();
  }, []);

  return (
    <section className="py-12 border-y border-dark-border bg-dark-surface/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Active Codes */}
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-brand-purple">
              {stats.isLoading ? '...' : stats.totalCodes > 100 ? `${stats.totalCodes}+` : `${stats.totalCodes}*`}
            </div>
            <div className="text-gray-400 text-sm mt-1">Codes actifs</div>
          </div>

          {/* Merchants */}
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-emerald-400">
              {stats.isLoading ? '...' : stats.merchants > 100 ? `${stats.merchants}+` : `${stats.merchants}*`}
            </div>
            <div className="text-gray-400 text-sm mt-1">Marchands</div>
          </div>

          {/* Countries */}
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-pink-400">
              {stats.isLoading ? '...' : stats.countries}
            </div>
            <div className="text-gray-400 text-sm mt-1">Pays EU</div>
          </div>

          {/* Launch Status */}
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-amber-400">
              🚀
            </div>
            <div className="text-gray-400 text-sm mt-1">Lancement Beta</div>
          </div>
        </div>

        {/* Honest disclaimer */}
        <p className="text-center text-gray-600 text-xs mt-6">
          * Nous venons de lancer! Ces chiffres grandiront avec votre aide. Pas de stats gonflées ici.
        </p>
      </div>
    </section>
  );
}
