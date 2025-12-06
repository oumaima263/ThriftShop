'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Copy, Check, Clock, ExternalLink, Search, Filter } from 'lucide-react';

// All available codes (will be fetched from API in production)
const ALL_CODES = [
  {
    id: '1',
    code: 'SAVE20',
    merchant: { name: 'Zalando', domain: 'zalando.com', logo: 'https://logo.clearbit.com/zalando.com' },
    discountType: 'PERCENTAGE',
    discountValue: 20,
    description: '20% off your first order',
    category: 'Fashion',
    successRate: 0.96,
    expiresIn: '2 days',
  },
  {
    id: '2',
    code: 'FREESHIP',
    merchant: { name: 'ASOS', domain: 'asos.com', logo: 'https://logo.clearbit.com/asos.com' },
    discountType: 'FREE_SHIPPING',
    discountValue: 0,
    description: 'Free shipping on all orders',
    category: 'Fashion',
    successRate: 0.99,
    expiresIn: '5 days',
  },
  {
    id: '3',
    code: 'WINTER25',
    merchant: { name: 'Nike', domain: 'nike.com', logo: 'https://logo.clearbit.com/nike.com' },
    discountType: 'PERCENTAGE',
    discountValue: 25,
    description: 'Winter sale extra 25% off',
    category: 'Sports',
    successRate: 0.93,
    expiresIn: '12 hours',
  },
  {
    id: '4',
    code: 'DEAL15',
    merchant: { name: 'H&M', domain: 'hm.com', logo: 'https://logo.clearbit.com/hm.com' },
    discountType: 'PERCENTAGE',
    discountValue: 15,
    description: '15% off everything',
    category: 'Fashion',
    successRate: 0.88,
    expiresIn: '3 days',
  },
  {
    id: '5',
    code: 'ADIDAS30',
    merchant: { name: 'Adidas', domain: 'adidas.com', logo: 'https://logo.clearbit.com/adidas.com' },
    discountType: 'PERCENTAGE',
    discountValue: 30,
    description: '30% off outlet items',
    category: 'Sports',
    successRate: 0.91,
    expiresIn: '1 week',
  },
  {
    id: '6',
    code: 'BEAUTY20',
    merchant: { name: 'Sephora', domain: 'sephora.fr', logo: 'https://logo.clearbit.com/sephora.com' },
    discountType: 'PERCENTAGE',
    discountValue: 20,
    description: '20% off on selected brands',
    category: 'Beauty',
    successRate: 0.85,
    expiresIn: '4 days',
  },
  {
    id: '7',
    code: 'TECH10',
    merchant: { name: 'Fnac', domain: 'fnac.com', logo: 'https://logo.clearbit.com/fnac.com' },
    discountType: 'FIXED',
    discountValue: 10,
    description: '10€ off orders over 50€',
    category: 'Electronics',
    successRate: 0.82,
    expiresIn: '6 days',
  },
  {
    id: '8',
    code: 'CDISCOUNT15',
    merchant: { name: 'Cdiscount', domain: 'cdiscount.com', logo: 'https://logo.clearbit.com/cdiscount.com' },
    discountType: 'PERCENTAGE',
    discountValue: 15,
    description: '15% off electronics',
    category: 'Electronics',
    successRate: 0.79,
    expiresIn: '2 days',
  },
  {
    id: '9',
    code: 'SHEIN35',
    merchant: { name: 'Shein', domain: 'shein.com', logo: 'https://logo.clearbit.com/shein.com' },
    discountType: 'PERCENTAGE',
    discountValue: 35,
    description: '35% off first order',
    category: 'Fashion',
    successRate: 0.94,
    expiresIn: '3 days',
  },
  {
    id: '10',
    code: 'BOOKING10',
    merchant: { name: 'Booking.com', domain: 'booking.com', logo: 'https://logo.clearbit.com/booking.com' },
    discountType: 'PERCENTAGE',
    discountValue: 10,
    description: '10% off hotel stays',
    category: 'Travel',
    successRate: 0.87,
    expiresIn: '1 week',
  },
];

const CATEGORIES = ['All', 'Fashion', 'Electronics', 'Beauty', 'Sports', 'Travel', 'Food'];

export default function CodesPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const copyCode = async (id: string, code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDiscount = (type: string, value: number) => {
    if (type === 'PERCENTAGE') return `${value}%`;
    if (type === 'FREE_SHIPPING') return 'Free Ship';
    return `${value}€`;
  };

  const filteredCodes = ALL_CODES.filter(code => {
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
            {CATEGORIES.map(cat => (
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

        {/* Codes Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCodes.map((item) => (
            <div
              key={item.id}
              className="bg-dark-surface border border-dark-border rounded-xl p-5 hover:border-brand-purple/50 transition"
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white rounded-lg p-1">
                  <Image
                    src={item.merchant.logo}
                    alt={item.merchant.name}
                    width={40}
                    height={40}
                    className="rounded"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-white">{item.merchant.name}</h3>
                  <span className="text-xs text-gray-500">{item.category}</span>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-400">
                    {formatDiscount(item.discountType, item.discountValue)}
                  </div>
                </div>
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
                  <span className="text-emerald-400">{Math.round(item.successRate * 100)}% success</span>
                  <span className="text-amber-500 flex items-center gap-1">
                    <Clock size={14} /> {item.expiresIn}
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

        {/* Empty state */}
        {filteredCodes.length === 0 && (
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

