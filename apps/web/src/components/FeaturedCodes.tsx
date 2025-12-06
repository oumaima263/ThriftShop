'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Copy, Check, Clock, TrendingUp, Youtube, Music2, AlertCircle } from 'lucide-react';

interface FeaturedCode {
  id: string;
  code: string;
  merchant: { name: string; domain: string; logo: string };
  discountType: string;
  discountValue: number;
  description: string;
  source: string;
  sourceInfluencer?: string;
  successRate: number;
  usageCount: number;
  isExclusive: boolean;
  expiresIn: string;
}

export function FeaturedCodes() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [codes, setCodes] = useState<FeaturedCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCodes() {
      try {
        const res = await fetch('/api/codes/featured');
        if (res.ok) {
          const data = await res.json();
          setCodes(data.codes || []);
        } else {
          // API not ready yet, show empty state
          setCodes([]);
        }
      } catch (e) {
        // API not available
        setCodes([]);
      } finally {
        setLoading(false);
      }
    }
    fetchCodes();
  }, []);

  const copyCode = async (id: string, code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'YOUTUBE': return <Youtube size={14} className="text-red-500" />;
      case 'TIKTOK': return <Music2 size={14} className="text-pink-500" />;
      default: return <TrendingUp size={14} className="text-brand-teal" />;
    }
  };

  const formatDiscount = (type: string, value: number) => {
    if (type === 'PERCENTAGE') return `${value}% OFF`;
    if (type === 'FREE_SHIPPING') return 'FREE SHIPPING';
    return `€${value} OFF`;
  };

  return (
    <section className="py-20 bg-dark-surface/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              🔥 Codes Promo du Moment
            </h2>
            <p className="text-gray-400">Codes vérifiés et mis à jour en temps réel</p>
          </div>
          <Link href="/codes" className="hidden md:block text-brand-purple hover:text-brand-purple-light transition">
            Voir tous les codes →
          </Link>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin text-4xl mb-4">⏳</div>
            <p className="text-gray-400">Chargement des codes...</p>
          </div>
        )}

        {/* Empty state - No codes yet */}
        {!loading && codes.length === 0 && (
          <div className="bg-dark-bg/50 border border-dark-border rounded-2xl p-8 text-center">
            <div className="text-5xl mb-4">🚀</div>
            <h3 className="text-xl font-bold text-white mb-2">Bientôt disponible!</h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Notre scraper collecte actuellement les meilleurs codes promo. 
              Revenez bientôt ou installez l'extension pour être notifié!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="#extension" 
                className="bg-brand-purple text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-purple-dark transition"
              >
                🧩 Installer l'Extension
              </Link>
              <a 
                href="mailto:contact@qalamsoftware.fr?subject=Notification codes ThriftShop" 
                className="bg-dark-surface text-white px-6 py-3 rounded-xl font-semibold border border-dark-border hover:border-brand-purple transition"
              >
                📧 Me notifier
              </a>
            </div>
          </div>
        )}

        {/* Codes grid */}
        {!loading && codes.length > 0 && (
        <div className="grid md:grid-cols-2 gap-6">
          {codes.map((item, index) => (
            <div
              key={item.id}
              className="coupon-ticket p-6 stagger-item"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-white p-1 shadow-md">
                    <Image
                      src={item.merchant.logo}
                      alt={item.merchant.name}
                      width={40}
                      height={40}
                      className="rounded"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-800">{item.merchant.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      {getSourceIcon(item.source)}
                      {item.sourceInfluencer && <span>{item.sourceInfluencer}</span>}
                    </div>
                  </div>
                </div>
                
                {item.isExclusive && (
                  <span className="bg-brand-purple text-white text-xs font-bold px-2 py-1 rounded">
                    EXCLUSIVE
                  </span>
                )}
              </div>

              {/* Code & Discount */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-3xl font-mono font-bold text-brand-purple mb-1">
                    {item.code}
                  </div>
                  <div className="text-xl font-bold text-emerald-600">
                    {formatDiscount(item.discountType, item.discountValue)}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyCode(item.id, item.code)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg font-semibold transition-all ${
                      copiedId === item.id
                        ? 'bg-emerald-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {copiedId === item.id ? (
                      <Check size={18} />
                    ) : (
                      <Copy size={18} />
                    )}
                  </button>
                  
                  {/* Shop Now - Affiliate Link */}
                  <a
                    href={`/go/${item.merchant.domain}?code=${item.code}`}
                    target="_blank"
                    rel="noopener"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold bg-brand-purple text-white hover:bg-brand-purple-dark transition-all"
                  >
                    🛒 Shop Now
                  </a>
                </div>
              </div>

              {/* Description */}
              <p className="text-gray-600 text-sm mb-4">{item.description}</p>

              {/* Footer */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4">
                  {/* Success rate */}
                  <div className="flex items-center gap-1">
                    <div className="success-bar w-16">
                      <div
                        className="success-bar-fill"
                        style={{ width: `${item.successRate * 100}%` }}
                      />
                    </div>
                    <span className="text-emerald-600 font-medium">
                      {Math.round(item.successRate * 100)}%
                    </span>
                  </div>
                  
                  {/* Usage count */}
                  <span className="text-gray-500">
                    {item.usageCount.toLocaleString()} uses
                  </span>
                </div>

                {/* Expiry */}
                <div className="flex items-center gap-1 text-amber-600">
                  <Clock size={14} />
                  <span>{item.expiresIn}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}

        {/* Mobile view all link */}
        <div className="text-center mt-8 md:hidden">
          <Link href="/codes" className="text-brand-purple hover:text-brand-purple-light transition">
            Voir tous les codes →
          </Link>
        </div>
      </div>
    </section>
  );
}



