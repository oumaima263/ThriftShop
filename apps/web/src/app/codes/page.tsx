'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Copy, Check, Clock, ExternalLink, Search, Filter } from 'lucide-react';

interface Code {
  id: string;
  code: string;
  merchant: { name: string; domain: string; logo: string };
  discountType: string;
  discountValue: number;
  description: string;
  category?: string;
  successRate: number;
  expiresIn?: string;
  validUntil?: string;
}

export default function CodesPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [codes, setCodes] = useState<Code[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>(['All']);

  useEffect(() => {
    async function fetchCodes() {
      try {
        setLoading(true);
        const response = await fetch('/api/codes?limit=500');
        const data = await response.json();
        
        if (data.success && (data.data?.codes || Array.isArray(data.data))) {
          // API returns data.data as array directly (not data.data.codes)
          const codesArray = data.data?.codes || data.data || [];
          setCodes(codesArray);
          
          // Extract unique categories
          const uniqueCategories = new Set<string>(['All']);
          codesArray.forEach((code: Code) => {
            if (code.category) {
              uniqueCategories.add(code.category);
            }
          });
          setCategories(Array.from(uniqueCategories));
        }
      } catch (error) {
        console.error('Failed to fetch codes:', error);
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

  const formatDiscount = (type: string, value: number | undefined) => {
    if (value == null || value === 0) return null; // Return null to hide
    if (type === 'PERCENTAGE') return `${value}%`;
    if (type === 'FREE_SHIPPING') return 'Free Ship';
    return `${value}€`;
  };

  // Logo with fallback - tries multiple sources
  const LogoWithFallback = ({ logo, name }: { logo: string; name: string }) => {
    const [hasError, setHasError] = useState(false);
    const [triedFallback, setTriedFallback] = useState(false);
    const initials = name.substring(0, 2).toUpperCase();
    
    const getDomainFromLogo = (logoUrl: string) => {
      try {
        if (logoUrl.includes('clearbit.com')) {
          const match = logoUrl.match(/clearbit\.com\/([^?]+)/);
          return match ? match[1] : null;
        }
        return null;
      } catch {
        return null;
      }
    };
    
    if ((hasError && triedFallback) || !logo) {
      return (
        <div className="w-10 h-10 rounded bg-gradient-to-br from-brand-purple to-brand-pink flex items-center justify-center text-white font-bold text-sm">
          {initials}
        </div>
      );
    }
    
    if (hasError && !triedFallback) {
      const domain = getDomainFromLogo(logo);
      if (domain) {
        return (
          <img
            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
            alt={name}
            width={40}
            height={40}
            className="rounded"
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
        width={40}
        height={40}
        className="rounded"
        onError={() => setHasError(true)}
      />
    );
  };

  const getExpiresIn = (validUntil?: string): string => {
    if (!validUntil) return 'No expiry';
    const expiry = new Date(validUntil);
    const now = new Date();
    const diff = expiry.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    if (days < 0) return 'Expired';
    if (days === 0) return 'Today';
    if (days === 1) return '1 day';
    if (days < 7) return `${days} days`;
    const weeks = Math.floor(days / 7);
    return `${weeks} week${weeks > 1 ? 's' : ''}`;
  };

  const filteredCodes = codes.filter(code => {
    const matchesSearch = code.merchant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         code.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || code.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <main className="min-h-screen bg-dark-bg">
      {/* Header */}
      <div className="bg-dark-surface border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold mb-2">🏷️ All Promo Codes</h1>
          <p className="text-gray-400">Find and use the best promo codes. Click "Shop" to go directly to the store!</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
            <input
              type="text"
              placeholder="Search stores or codes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-dark-surface border border-dark-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-brand-purple"
            />
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-brand-purple text-white'
                    : 'bg-dark-surface text-gray-400 hover:text-white border border-dark-border'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <p className="text-gray-500 mb-6">{filteredCodes.length} codes found</p>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin text-4xl mb-4">⏳</div>
            <p className="text-gray-400">Chargement des codes...</p>
          </div>
        )}

        {/* Codes Grid */}
        {!loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCodes.map((item) => (
            <div
              key={item.id}
              className="bg-dark-surface border border-dark-border rounded-xl p-5 hover:border-brand-purple/50 transition"
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white rounded-lg p-1">
                  <LogoWithFallback logo={item.merchant.logo} name={item.merchant.name} />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-white">{item.merchant.name}</h3>
                  {item.category && <span className="text-xs text-gray-500">{item.category}</span>}
                </div>
                {formatDiscount(item.discountType, item.discountValue) && (
                  <div className="text-right">
                    <div className="text-2xl font-bold text-emerald-400">
                      {formatDiscount(item.discountType, item.discountValue)}
                    </div>
                  </div>
                )}
              </div>

              {/* Code */}
              <div className="bg-dark-bg rounded-lg p-3 mb-3 flex items-center justify-between">
                <code className="text-xl font-mono font-bold text-brand-purple">
                  {item.code}
                </code>
                <button
                  onClick={() => copyCode(item.id, item.code)}
                  className={`p-2 rounded-lg transition ${
                    copiedId === item.id
                      ? 'bg-emerald-500 text-white'
                      : 'bg-dark-surface text-gray-400 hover:text-white'
                  }`}
                >
                  {copiedId === item.id ? <Check size={18} /> : <Copy size={18} />}
                </button>
              </div>

              {/* Description */}
              <p className="text-sm text-gray-400 mb-4">{item.description}</p>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-sm">
                  {(item.successRate ?? 0) > 0 && (
                    <span className="text-emerald-400">{Math.round((item.successRate ?? 0) * 100)}% success</span>
                  )}
                  <span className="text-amber-500 flex items-center gap-1">
                    <Clock size={14} /> {getExpiresIn(item.validUntil)}
                  </span>
                </div>
                
                {/* Shop Now Button */}
                <Link
                  href={`/go/${item.merchant.domain}?code=${item.code}`}
                  className="flex items-center gap-1 px-4 py-2 bg-brand-purple text-white text-sm font-semibold rounded-lg hover:bg-brand-purple-dark transition"
                >
                  Shop <ExternalLink size={14} />
                </Link>
              </div>
            </div>
          ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && filteredCodes.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-white mb-2">No codes found</h3>
            <p className="text-gray-500">Try a different search or category</p>
          </div>
        )}
      </div>
    </main>
  );
}




