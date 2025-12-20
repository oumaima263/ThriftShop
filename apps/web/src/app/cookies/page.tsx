import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata = {
  title: 'Cookie Policy - ThriftShop',
  description: 'ThriftShop cookie policy. Learn how we use cookies and how to manage them.',
};

// ====================================================
// UPDATE THIS DATE WHEN COOKIE POLICY CHANGES
const LAST_UPDATED = '2024-12-06';
const VERSION = '1.0';
// ====================================================

export default function CookiesPage() {
  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-4">Cookie Policy</h1>
        <p className="text-gray-400 mb-2">Last updated: {LAST_UPDATED}</p>
        <p className="text-gray-500 text-sm mb-8">Version {VERSION}</p>

        {/* QUICK SUMMARY */}
        <div className="bg-brand-purple/10 border border-brand-purple/30 p-6 rounded-lg mb-12">
          <h2 className="text-xl font-semibold text-brand-purple mb-4">🍪 Cookie Summary</h2>
          <ul className="space-y-2 text-gray-300">
            <li>✅ We use <strong>minimal</strong> cookies</li>
            <li>✅ <strong>No advertising</strong> cookies</li>
            <li>✅ <strong>No tracking</strong> across other websites</li>
            <li>✅ You can <strong>disable</strong> non-essential cookies</li>
            <li>✅ We are <strong>GDPR compliant</strong></li>
          </ul>
        </div>

        <div className="prose prose-invert max-w-none space-y-8">
          
          {/* SECTION 1: WHAT ARE COOKIES */}
          <section id="what-are-cookies">
            <h2 className="text-2xl font-semibold mb-4">1. What Are Cookies?</h2>
            <p className="text-gray-300">
              Cookies are small text files stored on your device when you visit a website. 
              They help websites remember your preferences and improve your experience.
            </p>
            <p className="text-gray-300 mt-4">
              ThriftShop uses cookies sparingly and only when necessary. We believe in 
              respecting your privacy.
            </p>
          </section>

          {/* SECTION 2: COOKIES WE USE */}
          <section id="cookies-we-use">
            <h2 className="text-2xl font-semibold mb-4">2. Cookies We Use</h2>
            
            {/* Essential Cookies */}
            <div className="mt-6">
              <h3 className="text-xl font-semibold text-emerald-400 mb-3">
                🟢 Essential Cookies (Required)
              </h3>
              <p className="text-gray-400 mb-4">
                These cookies are necessary for the website to function. You cannot disable them.
              </p>
              <div className="bg-dark-surface rounded-lg border border-dark-border overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-gray-400 border-b border-dark-border bg-dark-bg">
                      <th className="p-3">Cookie Name</th>
                      <th className="p-3">Purpose</th>
                      <th className="p-3">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300">
                    <tr className="border-b border-dark-border/50">
                      <td className="p-3 font-mono text-sm">ts_session</td>
                      <td className="p-3">Maintains your session</td>
                      <td className="p-3">Session</td>
                    </tr>
                    <tr className="border-b border-dark-border/50">
                      <td className="p-3 font-mono text-sm">ts_locale</td>
                      <td className="p-3">Remembers your language preference</td>
                      <td className="p-3">1 year</td>
                    </tr>
                    <tr className="border-b border-dark-border/50">
                      <td className="p-3 font-mono text-sm">ts_consent</td>
                      <td className="p-3">Stores your cookie consent choice</td>
                      <td className="p-3">1 year</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono text-sm">ts_theme</td>
                      <td className="p-3">Remembers dark/light mode preference</td>
                      <td className="p-3">1 year</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Functional Cookies */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-blue-400 mb-3">
                🔵 Functional Cookies (Optional)
              </h3>
              <p className="text-gray-400 mb-4">
                These cookies enhance your experience but are not required. You can disable them.
              </p>
              <div className="bg-dark-surface rounded-lg border border-dark-border overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-gray-400 border-b border-dark-border bg-dark-bg">
                      <th className="p-3">Cookie Name</th>
                      <th className="p-3">Purpose</th>
                      <th className="p-3">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300">
                    <tr className="border-b border-dark-border/50">
                      <td className="p-3 font-mono text-sm">ts_favorites</td>
                      <td className="p-3">Stores your favorite stores (if not logged in)</td>
                      <td className="p-3">1 year</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono text-sm">ts_recent</td>
                      <td className="p-3">Remembers recently viewed codes</td>
                      <td className="p-3">30 days</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Analytics Cookies */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-amber-400 mb-3">
                🟡 Analytics Cookies (Optional)
              </h3>
              <p className="text-gray-400 mb-4">
                These cookies help us understand how visitors use our website. All data is anonymized.
              </p>
              <div className="bg-dark-surface rounded-lg border border-dark-border overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-gray-400 border-b border-dark-border bg-dark-bg">
                      <th className="p-3">Cookie Name</th>
                      <th className="p-3">Purpose</th>
                      <th className="p-3">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300">
                    <tr className="border-b border-dark-border/50">
                      <td className="p-3 font-mono text-sm">_ts_analytics</td>
                      <td className="p-3">Anonymous usage statistics</td>
                      <td className="p-3">1 year</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono text-sm">_ts_id</td>
                      <td className="p-3">Anonymous visitor ID</td>
                      <td className="p-3">1 year</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-lg mt-4">
                <p className="text-amber-400 text-sm">
                  <strong>Note:</strong> Analytics data is anonymized and aggregated. We cannot 
                  identify individual users from this data.
                </p>
              </div>
            </div>

            {/* Cookies We DON'T Use */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-red-400 mb-3">
                🔴 Cookies We DO NOT Use
              </h3>
              <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-lg">
                <ul className="space-y-2 text-gray-300">
                  <li>❌ <strong>Advertising cookies</strong> - We don't show ads</li>
                  <li>❌ <strong>Third-party tracking</strong> - We don't let others track you</li>
                  <li>❌ <strong>Social media tracking</strong> - No Facebook Pixel, etc.</li>
                  <li>❌ <strong>Cross-site tracking</strong> - We don't follow you around the web</li>
                </ul>
              </div>
            </div>
          </section>

          {/* SECTION 3: AFFILIATE COOKIES */}
          <section id="affiliate-cookies">
            <h2 className="text-2xl font-semibold mb-4">3. Affiliate Partner Cookies</h2>
            <p className="text-gray-300">
              When you click an affiliate link to visit a merchant's website, that merchant 
              may set their own cookies to track the referral. This is standard practice and 
              is governed by the merchant's cookie policy, not ours.
            </p>
            <div className="bg-dark-surface p-4 rounded-lg border border-dark-border mt-4">
              <p className="text-gray-400">
                <strong>Example:</strong> If you click an affiliate link to Zalando, Zalando 
                may set a cookie to remember that ThriftShop referred you. This helps us earn 
                a commission if you make a purchase.
              </p>
            </div>
          </section>

          {/* SECTION 4: BROWSER EXTENSION */}
          <section id="extension-storage">
            <h2 className="text-2xl font-semibold mb-4">4. Browser Extension Storage</h2>
            <p className="text-gray-300">
              Our browser extension uses local storage (not cookies) to save your preferences:
            </p>
            <div className="bg-dark-surface rounded-lg border border-dark-border overflow-hidden mt-4">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-gray-400 border-b border-dark-border bg-dark-bg">
                    <th className="p-3">Key</th>
                    <th className="p-3">Purpose</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <tr className="border-b border-dark-border/50">
                    <td className="p-3 font-mono text-sm">autoApply</td>
                    <td className="p-3">Whether to auto-apply codes</td>
                  </tr>
                  <tr className="border-b border-dark-border/50">
                    <td className="p-3 font-mono text-sm">showNotifications</td>
                    <td className="p-3">Notification preferences</td>
                  </tr>
                  <tr className="border-b border-dark-border/50">
                    <td className="p-3 font-mono text-sm">locale</td>
                    <td className="p-3">Language preference</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-mono text-sm">totalSavings</td>
                    <td className="p-3">Your savings counter</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-gray-400 mt-4">
              This data is stored locally on your device and is not sent to our servers.
            </p>
          </section>

          {/* SECTION 5: MANAGING COOKIES */}
          <section id="manage-cookies">
            <h2 className="text-2xl font-semibold mb-4">5. Managing Cookies</h2>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">On Our Website</h3>
            <p className="text-gray-300">
              You can manage your cookie preferences using our cookie consent banner or by 
              visiting the Cookie Settings in the footer.
            </p>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">In Your Browser</h3>
            <p className="text-gray-300">
              You can also manage cookies through your browser settings:
            </p>
            <ul className="list-disc list-inside text-gray-300 mt-2 space-y-2">
              <li>
                <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-brand-purple hover:underline">
                  Chrome
                </a>
              </li>
              <li>
                <a href="https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer" target="_blank" rel="noopener noreferrer" className="text-brand-purple hover:underline">
                  Firefox
                </a>
              </li>
              <li>
                <a href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-brand-purple hover:underline">
                  Safari
                </a>
              </li>
              <li>
                <a href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="text-brand-purple hover:underline">
                  Edge
                </a>
              </li>
            </ul>
            
            <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-lg mt-4">
              <p className="text-amber-400">
                <strong>⚠️ Note:</strong> Blocking essential cookies may prevent some features 
                from working properly.
              </p>
            </div>
          </section>

          {/* SECTION 6: UPDATES */}
          <section id="updates">
            <h2 className="text-2xl font-semibold mb-4">6. Updates to This Policy</h2>
            <p className="text-gray-300">
              We may update this Cookie Policy when we add new features or change how we use 
              cookies. We will update the "Last updated" date and notify you of significant changes.
            </p>
          </section>

          {/* SECTION 7: CONTACT */}
          <section id="contact">
            <h2 className="text-2xl font-semibold mb-4">7. Contact Us</h2>
            <p className="text-gray-300">
              Questions about our cookie practices?
            </p>
            <div className="bg-dark-surface p-4 rounded-lg border border-dark-border mt-4">
              <p className="text-gray-300">
                <strong>Email:</strong>{' '}
                <a href="mailto:privacy@thriftshop.me" className="text-brand-purple hover:underline">
                  privacy@thriftshop.me
                </a>
              </p>
            </div>
          </section>

          {/* VERSION HISTORY */}
          <section id="history" className="mt-12 pt-8 border-t border-dark-border">
            <h2 className="text-xl font-semibold mb-4 text-gray-500">Version History</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="pb-2">Version</th>
                  <th className="pb-2">Date</th>
                  <th className="pb-2">Changes</th>
                </tr>
              </thead>
              <tbody className="text-gray-400">
                <tr>
                  <td className="py-1">1.0</td>
                  <td className="py-1">2024-12-06</td>
                  <td className="py-1">Initial version</td>
                </tr>
                {/* ADD NEW VERSIONS HERE WHEN YOU UPDATE */}
                {/* Example:
                <tr>
                  <td className="py-1">1.1</td>
                  <td className="py-1">2025-01-15</td>
                  <td className="py-1">Added analytics cookie details</td>
                </tr>
                */}
              </tbody>
            </table>
          </section>

        </div>
      </main>
      <Footer />
    </>
  );
}
























