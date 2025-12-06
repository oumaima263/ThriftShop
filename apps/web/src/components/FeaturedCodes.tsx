'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Copy, Check, Clock, TrendingUp, Youtube, Music2 } from 'lucide-react';

// Mock data - will be replaced with API call
const FEATURED_CODES = [
  {
    id: '1',
    code: 'SAVE20',
    merchant: { name: 'Zalando', domain: 'zalando.com', logo: 'https://logo.clearbit.com/zalando.com' },
    discountType: 'PERCENTAGE',
    discountValue: 20,
    description: '20% off your first order',
    source: 'YOUTUBE',
    sourceInfluencer: '@fashionista',
    successRate: 0.96,
    usageCount: 1250,
    isExclusive: true,
    expiresIn: '2 days',
  },
  {
    id: '2',
    code: 'FREESHIP',
    merchant: { name: 'ASOS', domain: 'asos.com', logo: 'https://logo.clearbit.com/asos.com' },
    discountType: 'FREE_SHIPPING',
    discountValue: 0,
    description: 'Free shipping on all orders',
    source: 'PARTNERSHIP',
    successRate: 0.99,
    usageCount: 890,
    isExclusive: false,
    expiresIn: '5 days',
  },
  {
    id: '3',
    code: 'WINTER25',
    merchant: { name: 'Nike', domain: 'nike.com', logo: 'https://logo.clearbit.com/nike.com' },
    discountType: 'PERCENTAGE',
    discountValue: 25,
    description: 'Winter sale extra 25% off',
    source: 'TIKTOK',
    sourceInfluencer: '@sneakerhead',
    successRate: 0.93,
    usageCount: 2100,
    isExclusive: true,
    expiresIn: '12 hours',
  },
  {
    id: '4',
    code: 'DEAL15',
    merchant: { name: 'H&M', domain: 'hm.com', logo: 'https://logo.clearbit.com/hm.com' },
    discountType: 'PERCENTAGE',
    discountValue: 15,
    description: '15% off everything',
    source: 'WEBSITE_SCRAPE',
    successRate: 0.88,
    usageCount: 650,
    isExclusive: false,
    expiresIn: '3 days',
  },
];

export function FeaturedCodes() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
              🔥 Hot Codes Right Now
            </h2>
            <p className="text-gray-400">Fresh codes verified in the last hour</p>
          </div>
          <a href="/codes" className="hidden md:block text-brand-purple hover:text-brand-purple-light transition">
            View all codes →
          </a>
        </div>

        {/* Codes grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {FEATURED_CODES.map((item, index) => (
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
                
                <button
                  onClick={() => copyCode(item.id, item.code)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                    copiedId === item.id
                      ? 'bg-emerald-500 text-white'
                      : 'bg-brand-purple text-white hover:bg-brand-purple-dark'
                  }`}
                >
                  {copiedId === item.id ? (
                    <>
                      <Check size={18} />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={18} />
                      Copy
                    </>
                  )}
                </button>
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

        {/* Mobile view all link */}
        <div className="text-center mt-8 md:hidden">
          <a href="/codes" className="text-brand-purple hover:text-brand-purple-light transition">
            View all codes →
          </a>
        </div>
      </div>
    </section>
  );
}



