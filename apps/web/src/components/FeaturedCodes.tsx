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
  qualityScore?: number;
}

export function FeaturedCodes() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [codes, setCodes] = useState<FeaturedCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCodes() {
      try {
        const res = await fetch('/api/codes?sortBy=success&limit=12');
        if (res.ok) {
          const data = await res.json();
          // API returns data.data as array directly (not data.data.codes)
          const codesArray = data.data?.codes || data.data || [];
          // Sort: exclusive + high success rate first
          const sorted = codesArray.sort((a: FeaturedCode, b: FeaturedCode) => {
            // Exclusive codes with high success rate get priority
            const aRate = a.successRate ?? 0;
            const bRate = b.successRate ?? 0;
            if (a.isExclusive && !b.isExclusive && aRate >= 0.7) return -1;
            if (!a.isExclusive && b.isExclusive && bRate >= 0.7) return 1;
            // Then sort by success rate
            if (bRate !== aRate) return bRate - aRate;
            // Then by quality
            return (b.qualityScore || 0) - (a.qualityScore || 0);
          });
          setCodes(sorted);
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

  const copyCode = async (id: string, code: string, merchantDomain: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    
    // ✅ NOUVEAU : Utiliser le système intelligent (Alternative 3 → 4 → 6)
    try {
      const response = await fetch(`/api/affiliate/auto-apply/${merchantDomain}?codeId=${id}`);
      const data = await response.json();
      
      if (data.success && data.data?.trackingUrl) {
        // Trouver l'élément du code
        const codeElement = document.querySelector(`[data-code-id="${id}"]`);
        if (codeElement) {
          // Utiliser le système intelligent
          const { guaranteeAffiliateCookie } = await import('@/lib/affiliateGuarantee');
          await guaranteeAffiliateCookie({
            trackingUrl: data.data.trackingUrl,
            merchantDomain: merchantDomain,
            codeId: id,
            codeElement: codeElement as HTMLElement,
          });
        }
      }
    } catch (error) {
      console.warn('Failed to guarantee affiliate cookie:', error);
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'YOUTUBE': return <Youtube size={14} className="text-red-500" />;
      case 'TIKTOK': return <Music2 size={14} className="text-pink-500" />;
      default: return <TrendingUp size={14} className="text-brand-teal" />;
    }
  };

  const formatDiscount = (type: string, value: number | undefined) => {
    if (value == null || value === 0) return null; // Return null to hide
    if (type === 'PERCENTAGE') return `${value}% OFF`;
    if (type === 'FREE_SHIPPING') return 'FREE SHIPPING';
    return `€${value} OFF`;
  };

  // Logo with fallback - tries multiple sources
  const LogoWithFallback = ({ logo, name }: { logo: string; name: string }) => {
    const [hasError, setHasError] = useState(false);
    const [triedFallback, setTriedFallback] = useState(false);
    const initials = name.substring(0, 2).toUpperCase();
    
    // Extract domain from logo URL for fallback
    const getDomainFromLogo = (logoUrl: string) => {
      try {
        if (logoUrl.includes('clearbit.com')) {
          // Extract domain from clearbit URL
          const match = logoUrl.match(/clearbit\.com\/([^?]+)/);
          return match ? match[1] : null;
        }
        return null;
      } catch {
        return null;
      }
    };
    
    // Show initials fallback
    if ((hasError && triedFallback) || !logo) {
      return (
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-brand-purple to-brand-pink flex items-center justify-center text-white font-bold text-lg">
          {initials}
        </div>
      );
    }
    
    // Try Google favicon as fallback when Clearbit fails
    if (hasError && !triedFallback) {
      const domain = getDomainFromLogo(logo);
      if (domain) {
        return (
          <img
            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
            alt={name}
            width={48}
            height={48}
            className="rounded-lg object-contain"
            onError={() => setTriedFallback(true)}
          />
        );
      }
      setTriedFallback(true);
    }
    
    return (
      <Image
        src={logo}
        alt={name}
        width={48}
        height={48}
        className="rounded-lg object-contain"
        onError={() => setHasError(true)}
      />
    );
  };

  return (
    <section className="py-20 bg-dark-surface/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-4xl md:text-5xl font-black mb-3 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Codes Promo Vérifiés
            </h2>
            <p className="text-lg text-gray-400">Mis à jour en temps réel • Taux de réussite affiché</p>
          </div>
          <Link href="/codes" className="hidden md:flex items-center gap-2 text-brand-purple hover:text-brand-purple-light transition font-semibold">
            Voir tous les codes
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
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
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {codes.map((item, index) => (
            <div
              key={item.id}
              data-code-id={item.id}
              className={`group relative bg-white rounded-2xl border-2 transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] ${
                item.isExclusive 
                  ? 'border-amber-400 shadow-lg shadow-amber-400/20' 
                  : item.successRate >= 0.8
                  ? 'border-emerald-400 shadow-lg shadow-emerald-400/20'
                  : 'border-gray-200 hover:border-brand-purple'
              }`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {/* Badges */}
              <div className="absolute top-4 right-4 flex gap-2">
                {item.isExclusive && (
                  <span className="bg-gradient-to-r from-amber-400 to-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                    <span>⭐</span> EXCLUSIVE
                  </span>
                )}
                {(item.successRate ?? 0) >= 0.8 && (
                  <span className="bg-gradient-to-r from-emerald-400 to-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                    {Math.round((item.successRate ?? 0) * 100)}% ✓
                  </span>
                )}
              </div>

              {/* Header */}
              <div className="flex items-center gap-4 mb-6 pt-2">
                <div className="w-16 h-16 rounded-xl bg-gray-50 p-2 shadow-sm flex-shrink-0">
                  <LogoWithFallback logo={item.merchant.logo} name={item.merchant.name} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-xl text-gray-900 mb-1 truncate">{item.merchant.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    {getSourceIcon(item.source)}
                    {item.sourceInfluencer && <span className="truncate">{item.sourceInfluencer}</span>}
                  </div>
                </div>
              </div>

              {/* Code & Discount */}
              <div className="mb-6">
                <div className="bg-gradient-to-r from-brand-purple/10 to-brand-pink/10 rounded-xl p-4 mb-4 border border-brand-purple/20">
                  <div className="text-4xl font-mono font-black text-brand-purple mb-2 tracking-wider text-center">
                    {item.code}
                  </div>
                  {formatDiscount(item.discountType, item.discountValue) && (
                    <div className="text-2xl font-black text-emerald-600 text-center">
                      {formatDiscount(item.discountType, item.discountValue)}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => copyCode(item.id, item.code, item.merchant.domain)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold transition-all ${
                      copiedId === item.id
                        ? 'bg-emerald-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check size={20} />
                        <span>Copié!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={20} />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                  
                  {/* Shop Now - Affiliate Link */}
                  <a
                    href={`/go/${item.merchant.domain}?code=${item.code}`}
                    target="_blank"
                    rel="noopener"
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold bg-gradient-to-r from-brand-purple to-brand-pink text-white hover:shadow-lg hover:scale-105 transition-all"
                  >
                    <span>🛒</span>
                    <span>Shop Now</span>
                  </a>
                </div>
              </div>

              {/* Description */}
              {item.description && (
                <p className="text-gray-600 text-sm mb-6 line-clamp-2">{item.description}</p>
              )}

              {/* Footer */}
              <div className="pt-4 border-t border-gray-200">
                {/* Success rate - only show if there's actual feedback */}
                {(item.usageCount ?? 0) > 0 && (
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-gray-500 uppercase">Taux de réussite</span>
                        <span className={`text-sm font-bold ${
                          (item.successRate ?? 0) >= 0.8 ? 'text-emerald-600' : 
                          (item.successRate ?? 0) >= 0.6 ? 'text-yellow-600' : 
                          'text-gray-500'
                        }`}>
                          {Math.round((item.successRate ?? 0) * 100)}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            (item.successRate ?? 0) >= 0.8 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' :
                            (item.successRate ?? 0) >= 0.6 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' :
                            'bg-gradient-to-r from-gray-400 to-gray-500'
                          }`}
                          style={{ width: `${Math.min((item.successRate ?? 0) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  {(item.usageCount ?? 0) > 0 && (
                    <span>💚 {(item.usageCount ?? 0).toLocaleString()} utilisations</span>
                  )}
                  {item.expiresIn && (
                    <div className="flex items-center gap-1">
                      <Clock size={12} />
                      <span>{item.expiresIn}</span>
                    </div>
                  )}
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



