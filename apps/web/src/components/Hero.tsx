import Link from 'next/link';
import { Ticket, Sparkles, TrendingUp } from 'lucide-react';

export function Hero() {
  return (
    <section className="relative overflow-hidden py-20 lg:py-32">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-purple/20 via-dark-bg to-brand-teal/10" />
      
      {/* Floating tickets decoration */}
      <div className="absolute top-20 left-10 text-6xl opacity-20 animate-bounce-slow">🎫</div>
      <div className="absolute top-40 right-20 text-4xl opacity-20 animate-bounce-slow delay-300">🎟️</div>
      <div className="absolute bottom-20 left-1/4 text-5xl opacity-20 animate-bounce-slow delay-500">💰</div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-brand-purple/20 border border-brand-purple/30 rounded-full px-4 py-2 mb-8">
            <Sparkles size={16} className="text-brand-purple" />
            <span className="text-sm text-brand-purple-light">Over 10,000+ codes available</span>
          </div>

          {/* Main heading */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display mb-4">
            <span className="text-brand-purple">THRIFT</span>
            <span className="text-brand-teal">SHOP</span>
          </h1>
          
          {/* Tagline */}
          <p className="text-2xl md:text-3xl text-ticket-gold font-display mb-6">
            Where Coupons Are King! 👑
          </p>

          {/* Description */}
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Pop some tags and never miss a discount! Find and auto-apply the best 
            promo codes at checkout across 10,000+ European stores.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/extension" className="btn-primary text-lg flex items-center gap-2 glow-purple">
              <Ticket size={20} />
              Install Free Extension
            </Link>
            <Link href="/stores" className="btn-secondary text-lg flex items-center gap-2">
              <TrendingUp size={20} />
              Browse Codes
            </Link>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-gray-500">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🔒</span>
              <span>100% Free</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🚫</span>
              <span>No Ads</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🇪🇺</span>
              <span>Made for Europe</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">💚</span>
              <span>Privacy First</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


