'use client';

import { useState } from 'react';
import Link from 'next/link';
import { storeLinks, storeAvailability } from '@/config/storeLinks';

type Platform = 'ios' | 'android';

export function MobileApps() {
  const [platform, setPlatform] = useState<Platform>('ios');
  const currentLink = platform === 'ios' ? storeLinks.ios : storeLinks.android;
  const isPlatformAvailable = platform === 'ios' ? storeAvailability.ios : storeAvailability.android;

  return (
    <section id="mobile" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-dark-bg via-dark-surface/50 to-dark-bg" />

      <div className="relative max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <span className="inline-block bg-emerald-500/20 text-emerald-400 text-sm font-semibold px-4 py-2 rounded-full mb-4">
            📱 Applications Mobiles
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            ThriftShop dans
            <br />
            <span className="text-emerald-400">votre poche</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Économisez même sur mobile! Notre app détecte automatiquement les champs 
            de code promo dans toutes vos applications de shopping.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Phone mockup */}
          <div className="relative flex justify-center">
            {/* Phone frame */}
            <div className="relative w-[280px] h-[580px] bg-dark-surface rounded-[40px] border-4 border-gray-800 shadow-2xl overflow-hidden">
              {/* Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-10" />
              
              {/* Screen content */}
              <div className="h-full bg-dark-bg pt-8 px-4 pb-4">
                {/* Status bar */}
                <div className="flex justify-between items-center px-2 mb-4 text-xs text-gray-400">
                  <span>9:41</span>
                  <div className="flex items-center gap-1">
                    <span>📶</span>
                    <span>🔋</span>
                  </div>
                </div>

                {/* App header */}
                <div className="text-center mb-6">
                  <div className="text-3xl mb-2">🏷️</div>
                  <h3 className="font-bold text-lg">ThriftShop</h3>
                  <p className="text-sm text-gray-400">Auto-fill activé</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-dark-surface rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-brand-purple">127€</div>
                    <div className="text-xs text-gray-400">Économisé</div>
                  </div>
                  <div className="bg-dark-surface rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-emerald-400">23</div>
                    <div className="text-xs text-gray-400">Codes utilisés</div>
                  </div>
                </div>

                {/* Recent codes */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-400 mb-2">Codes récents</h4>
                  <div className="space-y-2">
                    {[
                      { store: 'Zalando', code: 'SAVE20', saved: '18€' },
                      { store: 'Nike', code: 'WINTER25', saved: '35€' },
                      { store: 'ASOS', code: 'FREESHIP', saved: '5€' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between bg-dark-surface rounded-lg p-3">
                        <div>
                          <div className="font-semibold text-sm">{item.store}</div>
                          <code className="text-xs text-brand-purple">{item.code}</code>
                        </div>
                        <span className="text-emerald-400 font-bold">-{item.saved}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Auto-fill status */}
                <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-3 flex items-center gap-3">
                  <span className="text-2xl">✅</span>
                  <div>
                    <div className="font-semibold text-emerald-400 text-sm">Auto-Fill Actif</div>
                    <div className="text-xs text-gray-400">Détecte les apps de shopping</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Glow effect */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl" />
          </div>

          {/* Right: Platform selection & features */}
          <div>
            {/* Platform tabs */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={() => setPlatform('ios')}
                className={`
                  flex-1 flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all
                  ${platform === 'ios' 
                    ? 'border-white bg-white/10' 
                    : 'border-dark-border hover:border-gray-600'}
                `}
              >
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                </svg>
                <div className="text-left">
                  <div className="font-bold">iOS</div>
                  <div className="text-xs text-gray-400">App Store</div>
                </div>
              </button>
              <button
                onClick={() => setPlatform('android')}
                className={`
                  flex-1 flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all
                  ${platform === 'android' 
                    ? 'border-emerald-500 bg-emerald-500/10' 
                    : 'border-dark-border hover:border-gray-600'}
                `}
              >
                <svg className="w-8 h-8 text-emerald-500" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8C2.67 8 2 8.67 2 9.5v7c0 .83.67 1.5 1.5 1.5S5 17.33 5 16.5v-7C5 8.67 4.33 8 3.5 8zm17 0c-.83 0-1.5.67-1.5 1.5v7c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-7c0-.83-.67-1.5-1.5-1.5zm-4.97-5.84l1.3-1.3c.2-.2.2-.51 0-.71-.2-.2-.51-.2-.71 0l-1.48 1.48C13.85 1.23 12.95 1 12 1c-.96 0-1.86.23-2.66.63L7.85.15c-.2-.2-.51-.2-.71 0-.2.2-.2.51 0 .71l1.31 1.31C6.97 3.26 6 5.01 6 7h12c0-1.99-.97-3.75-2.47-4.84zM10 5H9V4h1v1zm5 0h-1V4h1v1z"/>
                </svg>
                <div className="text-left">
                  <div className="font-bold">Android</div>
                  <div className="text-xs text-gray-400">Google Play</div>
                </div>
              </button>
            </div>

            {/* Download button */}
            <Link
              href={isPlatformAvailable ? currentLink : '#'}
              target={isPlatformAvailable ? '_blank' : undefined}
              className={`
                flex items-center justify-center gap-3 w-full py-4 rounded-xl font-bold text-lg transition-all
                ${platform === 'ios' 
                  ? 'bg-white text-black hover:bg-gray-200' 
                  : 'bg-emerald-500 text-white hover:bg-emerald-600'}
                ${isPlatformAvailable ? 'hover:scale-105' : 'opacity-60 cursor-not-allowed'}
              `}
              aria-disabled={!isPlatformAvailable}
            >
              <span className="text-2xl">{platform === 'ios' ? '' : '▶'}</span>
              <span>
                {isPlatformAvailable
                  ? platform === 'ios'
                    ? 'Télécharger sur l\'App Store'
                    : 'Télécharger sur Google Play'
                  : 'Lien à venir'}
              </span>
            </Link>

            {/* Features */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                { icon: '🔍', title: 'Auto-Détection', desc: 'Trouve les champs promo dans toutes les apps' },
                { icon: '⚡', title: 'Instantané', desc: 'Injection en moins d\'une seconde' },
                { icon: '🔒', title: 'Sécurisé', desc: 'Ne lit que les champs de code promo' },
                { icon: '🌍', title: 'Multi-Langue', desc: 'Fonctionne dans toute l\'Europe' },
              ].map((feature, i) => (
                <div key={i} className="bg-dark-surface rounded-xl p-4 border border-dark-border">
                  <div className="text-2xl mb-2">{feature.icon}</div>
                  <div className="font-semibold mb-1">{feature.title}</div>
                  <div className="text-sm text-gray-400">{feature.desc}</div>
                </div>
              ))}
            </div>

            {/* Privacy note */}
            <div className="mt-6 bg-brand-purple/10 border border-brand-purple/30 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">🔐</span>
                <div>
                  <div className="font-semibold text-brand-purple">Vie privée respectée</div>
                  <div className="text-sm text-gray-400">
                    L'app n'accède qu'aux champs de code promo. Jamais à vos mots de passe, 
                    infos bancaires ou messages personnels.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

