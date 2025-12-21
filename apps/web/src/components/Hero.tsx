'use client';

import Link from 'next/link';

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-purple/20 via-dark-bg to-brand-pink/10" />
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
      
      {/* Floating elements */}
      <div className="absolute top-20 left-10 text-6xl animate-bounce opacity-50 hidden md:block">🏷️</div>
      <div className="absolute top-40 right-20 text-4xl animate-pulse opacity-50 hidden md:block">💰</div>
      <div className="absolute bottom-40 left-1/4 text-5xl animate-bounce delay-300 opacity-50 hidden lg:block">🛍️</div>
      <div className="absolute bottom-20 right-1/3 text-4xl animate-pulse delay-500 opacity-50 hidden lg:block">✨</div>

      <div className="relative max-w-7xl mx-auto px-4 py-12 md:py-20 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        {/* Left: Text content */}
        <div className="text-center lg:text-left">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/30 rounded-full px-4 py-2 mb-6">
            <span className="animate-pulse">🚀</span>
            <span className="text-sm font-medium text-amber-400">Nouveau! En version Beta</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-6 leading-tight">
            <span className="bg-gradient-to-r from-brand-purple via-brand-pink to-brand-teal bg-clip-text text-transparent">
              Ne Ratez Plus
            </span>
            <br />
            <span className="text-white">
              Aucune Réduction
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
            ThriftShop trouve et applique <strong className="text-white">automatiquement</strong> les meilleurs codes promo 
            sur <strong className="text-white">tous vos sites marchands</strong>. Extension + App mobile.
          </p>

          {/* Download buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8">
            <Link
              href="#extension"
              className="group flex items-center justify-center gap-3 bg-brand-purple hover:bg-brand-purple/90 text-white font-bold px-6 md:px-8 py-4 rounded-xl transition-all hover:scale-105 hover:shadow-lg hover:shadow-brand-purple/30"
            >
              <svg className="w-5 h-5 md:w-6 md:h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
              </svg>
              <span className="text-sm md:text-base">Extension Chrome</span>
              <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Gratuit</span>
            </Link>

            <div className="flex gap-3 justify-center">
              <Link
                href="#mobile"
                className="flex items-center justify-center gap-2 bg-dark-surface hover:bg-dark-surface/80 border border-dark-border text-white font-semibold px-5 md:px-6 py-4 rounded-xl transition-all hover:scale-105"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                </svg>
                <span>iOS</span>
              </Link>
              <Link
                href="#mobile"
                className="flex items-center justify-center gap-2 bg-dark-surface hover:bg-dark-surface/80 border border-dark-border text-white font-semibold px-5 md:px-6 py-4 rounded-xl transition-all hover:scale-105"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.523 15.34c-.5-1.23-.65-2.53-.52-3.81.13-1.28.5-2.53 1.09-3.69l-3.84 2.03c-.39-.85-.58-1.77-.56-2.7l-1.93.6c-.05 1.09.11 2.17.47 3.19l-5.38 2.84c-.08.04-.12.14-.08.22l1.14 2.18c.04.08.14.12.22.08l5.38-2.84c.7.74 1.54 1.34 2.47 1.76l.41-1.93c-.64-.24-1.24-.56-1.78-.97l3.84-2.03c-.43.91-.74 1.87-.93 2.85-.01.04 0 .08.02.12l1.94-.98c.04-.02.06-.06.04-.1l-.02-.02z"/>
                </svg>
                <span>Android</span>
              </Link>
            </div>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 md:gap-6 text-xs md:text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              100% Gratuit
            </div>
            <div className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              Pas de pub
            </div>
            <div className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              Vie privée respectée
            </div>
            <div className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              Sans inscription
            </div>
          </div>
        </div>

        {/* Right: App preview */}
        <div className="relative hidden lg:block">
          <div className="relative z-10">
            {/* Browser mockup */}
            <div className="bg-dark-surface rounded-2xl border border-dark-border shadow-2xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 bg-dark-bg border-b border-dark-border">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="flex-1 bg-dark-surface rounded-lg px-4 py-1 text-sm text-gray-400">
                  zalando.com/checkout
                </div>
              </div>
              <div className="p-6">
                {/* Fake checkout with ThriftShop popup */}
                <div className="space-y-4">
                  <div className="text-lg font-semibold">Panier (2 articles)</div>
                  <div className="flex justify-between text-gray-400">
                    <span>Sous-total</span>
                    <span>89,90 €</span>
                  </div>
                  
                  {/* Coupon input with ThriftShop */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Code promo"
                      value="SAVE20"
                      readOnly
                      className="w-full bg-dark-bg border-2 border-brand-purple rounded-lg px-4 py-3 text-white"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 bg-brand-purple text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <span>🏷️</span> ThriftShop
                    </div>
                  </div>
                  
                  {/* Savings */}
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Réduction appliquée</span>
                    <span>-17,98 €</span>
                  </div>
                  
                  <div className="flex justify-between text-xl font-bold pt-2 border-t border-dark-border">
                    <span>Total</span>
                    <span>71,92 €</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* ThriftShop notification (positioned below card to avoid overlap) */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 bg-gradient-to-r from-brand-purple to-brand-pink p-4 rounded-xl shadow-lg animate-pulse pointer-events-none">
              <div className="flex items-center gap-3 text-white">
                <span className="text-2xl">🎉</span>
                <div>
                  <div className="font-bold">Code appliqué!</div>
                  <div className="text-sm opacity-90">Vous économisez 17,98 €</div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Glow effect */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-purple/30 rounded-full blur-3xl" />
        </div>
      </div>
    </section>
  );
}
