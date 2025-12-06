import { Chrome, Smartphone, Check } from 'lucide-react';
import Link from 'next/link';

const FEATURES = [
  'Auto-applies best code at checkout',
  'Works on 10,000+ stores',
  '100% free, no account needed',
  'No ads, ever',
  'Privacy-focused',
  '24 EU languages supported',
];

export function Extension() {
  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="card p-8 md:p-12 bg-gradient-to-br from-brand-purple/20 to-brand-teal/20 border-brand-purple/30">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Get the Extension & Mobile App
              </h2>
              <p className="text-gray-400 text-lg mb-8">
                Install once, save forever. Our extension automatically finds and applies 
                the best promo codes whenever you shop online.
              </p>

              {/* Features list */}
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                {FEATURES.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Check size={18} className="text-emerald-500 flex-shrink-0" />
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/extension"
                  className="btn-primary flex items-center justify-center gap-2"
                >
                  <Chrome size={20} />
                  Add to Chrome - Free
                </Link>
                <Link
                  href="/mobile"
                  className="btn-secondary flex items-center justify-center gap-2"
                >
                  <Smartphone size={20} />
                  Get Mobile App
                </Link>
              </div>
            </div>

            {/* Visual */}
            <div className="relative">
              <div className="bg-dark-bg rounded-2xl p-6 border border-dark-border shadow-2xl">
                {/* Mock extension popup */}
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-dark-border">
                  <span className="text-2xl">🎫</span>
                  <div>
                    <div className="font-display">
                      <span className="text-brand-purple">THRIFT</span>
                      <span className="text-brand-teal">SHOP</span>
                    </div>
                    <div className="text-xs text-gray-500">3 codes found!</div>
                  </div>
                </div>
                
                {/* Mock codes */}
                <div className="space-y-3">
                  {['SAVE20', 'EXTRA15', 'FREESHIP'].map((code, i) => (
                    <div key={code} className="flex items-center justify-between bg-dark-surface p-3 rounded-lg">
                      <div>
                        <div className="font-mono text-brand-purple font-bold">{code}</div>
                        <div className="text-xs text-gray-500">
                          {i === 0 ? '20% off' : i === 1 ? '15% off' : 'Free shipping'}
                        </div>
                      </div>
                      <button className="bg-brand-purple text-white text-sm px-3 py-1 rounded">
                        Apply
                      </button>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 pt-4 border-t border-dark-border text-center text-sm text-gray-500">
                  ✨ Best code auto-applied!
                </div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-brand-purple/20 rounded-full blur-2xl" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-brand-teal/20 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


