import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-dark-surface border-t border-dark-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <span className="text-3xl">🎫</span>
              <div>
                <span className="font-display text-xl text-brand-purple">THRIFT</span>
                <span className="font-display text-xl text-brand-teal">SHOP</span>
              </div>
            </Link>
            <p className="text-gray-500 text-sm mb-4">
              Where Coupons Are King! Pop some tags and save money across Europe.
            </p>
            <div className="flex gap-4">
              <a href="https://twitter.com/thriftshop" className="text-gray-500 hover:text-white transition">
                𝕏
              </a>
              <a href="https://instagram.com/thriftshop" className="text-gray-500 hover:text-white transition">
                📷
              </a>
              <a href="https://tiktok.com/@thriftshop" className="text-gray-500 hover:text-white transition">
                🎵
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Explorer</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/codes" className="text-gray-500 hover:text-white transition">Tous les codes</Link></li>
              <li><Link href="/stores" className="text-gray-500 hover:text-white transition">Boutiques</Link></li>
              <li><Link href="/categories" className="text-gray-500 hover:text-white transition">Catégories</Link></li>
              <li><Link href="/submit" className="text-gray-500 hover:text-white transition">Soumettre un code</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Get ThriftShop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/extension" className="text-gray-500 hover:text-white transition">Chrome Extension</Link></li>
              <li><Link href="/extension/firefox" className="text-gray-500 hover:text-white transition">Firefox Extension</Link></li>
              <li><Link href="/mobile/android" className="text-gray-500 hover:text-white transition">Android App</Link></li>
              <li><Link href="/mobile/ios" className="text-gray-500 hover:text-white transition">iOS App</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Légal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/terms" className="text-gray-500 hover:text-white transition">CGU</Link></li>
              <li><Link href="/privacy" className="text-gray-500 hover:text-white transition">Confidentialité</Link></li>
              <li><Link href="/cookies" className="text-gray-500 hover:text-white transition">Cookies</Link></li>
              <li><Link href="/transparency" className="text-gray-500 hover:text-white transition">Transparence</Link></li>
              <li><a href="mailto:contact@qalamsoftware.fr" className="text-gray-500 hover:text-white transition">Contact</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-dark-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} ThriftShop. Made with 💜 by Qalam Software.
          </p>
          
          {/* Affiliate disclosure */}
          <p className="text-gray-600 text-xs max-w-md text-center md:text-right">
            🤝 Some links may be affiliate links. This doesn't affect your price or which codes we show.{' '}
            <Link href="/transparency" className="text-brand-purple hover:underline">Learn more</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}


