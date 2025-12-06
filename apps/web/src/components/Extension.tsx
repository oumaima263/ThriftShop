'use client';

import { useState } from 'react';
import Link from 'next/link';
import { storeLinks, storeAvailability } from '@/config/storeLinks';

type Browser = 'chrome' | 'firefox' | 'safari' | 'edge';

const BROWSER_DATA: Record<Browser, { name: string; icon: string; url: string; available: boolean }> = {
  chrome: {
    name: 'Chrome',
    icon: '🌐',
    url: storeLinks.chrome,
    available: storeAvailability.chrome,
  },
  firefox: {
    name: 'Firefox',
    icon: '🦊',
    url: storeLinks.firefox,
    available: storeAvailability.firefox,
  },
  safari: {
    name: 'Safari',
    icon: '🧭',
    url: storeLinks.safari,
    available: storeAvailability.safari,
  },
  edge: {
    name: 'Edge',
    icon: '📘',
    url: storeLinks.edge,
    available: storeAvailability.edge,
  },
};

export function Extension() {
  const [selectedBrowser, setSelectedBrowser] = useState<Browser>('chrome');

  return (
    <section id="extension" className="py-24 bg-dark-surface relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-brand-purple/5 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-purple/10 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <span className="inline-block bg-brand-purple/20 text-brand-purple text-sm font-semibold px-4 py-2 rounded-full mb-4">
            🧩 Extension Navigateur
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Installez l'Extension
            <br />
            <span className="text-brand-purple">en 30 secondes</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            L'extension détecte automatiquement les champs de code promo et applique 
            les meilleurs codes. Aucune action requise de votre part!
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Browser selection */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-gray-300">
              Choisissez votre navigateur
            </h3>
            
            <div className="grid grid-cols-2 gap-3 mb-8">
              {(Object.keys(BROWSER_DATA) as Browser[]).map((browser) => {
                const data = BROWSER_DATA[browser];
                return (
                  <button
                    key={browser}
                    onClick={() => setSelectedBrowser(browser)}
                    className={`
                      relative p-4 rounded-xl border-2 transition-all text-left
                      ${selectedBrowser === browser 
                        ? 'border-brand-purple bg-brand-purple/10' 
                        : 'border-dark-border bg-dark-bg hover:border-gray-600'}
                      ${!data.available && 'opacity-60'}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{data.icon}</span>
                      <div>
                        <div className="font-semibold">{data.name}</div>
                        <div className="text-xs text-gray-500">
                          {data.available ? 'Disponible' : 'Bientôt'}
                        </div>
                      </div>
                    </div>
                    {!data.available && (
                      <span className="absolute top-2 right-2 text-xs bg-amber-500/20 text-amber-400 px-2 py-1 rounded-full">
                        Soon
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Install button */}
            <Link
              href={BROWSER_DATA[selectedBrowser].url}
              target="_blank"
              className={`
                flex items-center justify-center gap-3 w-full py-4 rounded-xl font-bold text-lg transition-all
                ${BROWSER_DATA[selectedBrowser].available
                  ? 'bg-brand-purple hover:bg-brand-purple/90 text-white hover:scale-105'
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'}
              `}
            >
              {BROWSER_DATA[selectedBrowser].available ? (
                <>
                  <span>Installer pour {BROWSER_DATA[selectedBrowser].name}</span>
                  <span className="text-2xl">→</span>
                </>
              ) : (
                <>
                  <span>Bientôt disponible</span>
                  <span>⏳</span>
                </>
              )}
            </Link>

            {/* Features list */}
            <div className="mt-8 space-y-3">
              {[
                '✨ Détection automatique des champs promo',
                '🎯 Application en un clic',
                '📊 Taux de succès affichés',
                '🔒 Aucune donnée personnelle collectée',
                '🌍 Fonctionne sur tous les sites e-commerce',
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3 text-gray-300">
                  <span className="text-brand-purple">✓</span>
                  {feature}
                </div>
              ))}
            </div>

            {/* Mobile apps */}
            <div className="mt-8 pt-8 border-t border-dark-border">
              <h4 className="text-sm font-semibold text-gray-400 mb-4">
                📱 Également disponible sur mobile
              </h4>
              <div className="flex gap-3">
                <Link
                  href={storeLinks.ios}
                  target="_blank"
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-dark-bg border border-dark-border hover:border-gray-600 transition"
                >
                  <span className="text-2xl">🍎</span>
                  <div className="text-left">
                    <div className="text-xs text-gray-500">App Store</div>
                    <div className="text-sm font-semibold">iOS</div>
                  </div>
                </Link>
                <Link
                  href={storeLinks.android}
                  target="_blank"
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-dark-bg border border-dark-border hover:border-gray-600 transition"
                >
                  <span className="text-2xl">🤖</span>
                  <div className="text-left">
                    <div className="text-xs text-gray-500">Google Play</div>
                    <div className="text-sm font-semibold">Android</div>
                  </div>
                </Link>
              </div>
              <p className="text-xs text-gray-500 mt-3 text-center">
                L'app mobile utilise l'accessibilité Android / Safari Extension iOS 
                pour appliquer automatiquement les codes promo dans TOUTES vos apps shopping!
              </p>
            </div>
          </div>

          {/* Right: Extension preview */}
          <div className="relative">
            <div className="bg-dark-bg rounded-2xl border border-dark-border p-6 shadow-2xl">
              {/* Extension popup mockup */}
              <div className="bg-gradient-to-r from-brand-purple to-brand-pink p-4 rounded-xl mb-4">
                <div className="flex items-center gap-3 text-white">
                  <span className="text-3xl">🏷️</span>
                  <div>
                    <div className="font-bold text-lg">ThriftShop</div>
                    <div className="text-sm opacity-90">3 codes disponibles</div>
                  </div>
                </div>
              </div>

              {/* Coupon list */}
              <div className="space-y-3">
                {[
                  { code: 'SAVE20', discount: '20%', success: 96 },
                  { code: 'FREESHIP', discount: 'Free shipping', success: 99 },
                  { code: 'EXTRA10', discount: '10€', success: 88 },
                ].map((coupon, i) => (
                  <div
                    key={i}
                    className={`
                      p-3 rounded-lg border cursor-pointer transition-all
                      ${i === 0 
                        ? 'border-brand-purple bg-brand-purple/10' 
                        : 'border-dark-border hover:border-gray-600'}
                    `}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <code className="text-brand-purple font-bold">{coupon.code}</code>
                        <div className="text-sm text-gray-400">{coupon.discount}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-emerald-400 font-semibold">{coupon.success}%</div>
                        <div className="text-xs text-gray-500">succès</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button className="w-full mt-4 py-3 bg-brand-purple rounded-lg font-semibold hover:bg-brand-purple/90 transition">
                Appliquer le meilleur code
              </button>
            </div>

            {/* Decoration */}
            <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-brand-purple/20 rounded-full blur-3xl" />
          </div>
        </div>
      </div>
    </section>
  );
}
