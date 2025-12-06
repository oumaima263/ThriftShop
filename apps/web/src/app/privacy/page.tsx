import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata = {
  title: 'Privacy Policy - ThriftShop',
  description: 'ThriftShop privacy policy. We respect your privacy and never sell your data.',
};

// ====================================================
// UPDATE THIS DATE WHEN PRIVACY POLICY CHANGES
const LAST_UPDATED = '2024-12-06';
const VERSION = '1.0';
// ====================================================

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
        <p className="text-gray-400 mb-2">Last updated: {LAST_UPDATED}</p>
        <p className="text-gray-500 text-sm mb-8">Version {VERSION}</p>

        {/* QUICK SUMMARY */}
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-lg mb-12">
          <h2 className="text-xl font-semibold text-emerald-400 mb-4">🔒 Privacy at a Glance</h2>
          <ul className="space-y-2 text-gray-300">
            <li>✅ We <strong>DO NOT</strong> sell your personal data</li>
            <li>✅ We <strong>DO NOT</strong> show ads</li>
            <li>✅ We collect <strong>minimal</strong> data needed to operate</li>
            <li>✅ We are <strong>transparent</strong> about affiliate relationships</li>
            <li>✅ We comply with <strong>GDPR</strong></li>
            <li>✅ You can <strong>delete</strong> your data anytime</li>
          </ul>
        </div>

        <div className="prose prose-invert max-w-none space-y-8">
          
          {/* SECTION 1: INTRODUCTION */}
          <section id="introduction">
            <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
            <p className="text-gray-300">
              ThriftShop ("we", "us", "our") is operated by Qalam Software. This Privacy Policy 
              explains how we collect, use, and protect your information when you use our website 
              (thriftshop.me), browser extension, and mobile applications (collectively, "Service").
            </p>
            <p className="text-gray-300 mt-4">
              We are committed to protecting your privacy and being transparent about our practices. 
              This policy is designed to be clear and easy to understand.
            </p>
          </section>

          {/* SECTION 2: DATA WE COLLECT */}
          <section id="data-collected">
            <h2 className="text-2xl font-semibold mb-4">2. Data We Collect</h2>
            
            <h3 className="text-xl font-semibold text-emerald-400 mt-6 mb-3">2.1 Data We DO Collect</h3>
            <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-gray-400 border-b border-dark-border">
                    <th className="pb-2">Data Type</th>
                    <th className="pb-2">Purpose</th>
                    <th className="pb-2">Retention</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <tr className="border-b border-dark-border/50">
                    <td className="py-3">Anonymous usage stats</td>
                    <td className="py-3">Improve code rankings</td>
                    <td className="py-3">Aggregated, indefinite</td>
                  </tr>
                  <tr className="border-b border-dark-border/50">
                    <td className="py-3">Code feedback (worked/didn't work)</td>
                    <td className="py-3">Calculate success rates</td>
                    <td className="py-3">Indefinite</td>
                  </tr>
                  <tr className="border-b border-dark-border/50">
                    <td className="py-3">Favorite stores (if logged in)</td>
                    <td className="py-3">Personalization</td>
                    <td className="py-3">Until account deletion</td>
                  </tr>
                  <tr className="border-b border-dark-border/50">
                    <td className="py-3">Language preference</td>
                    <td className="py-3">Display content in your language</td>
                    <td className="py-3">Until changed/deleted</td>
                  </tr>
                  <tr className="border-b border-dark-border/50">
                    <td className="py-3">Device type & browser</td>
                    <td className="py-3">Bug fixing, compatibility</td>
                    <td className="py-3">30 days</td>
                  </tr>
                  <tr>
                    <td className="py-3">Email (if provided)</td>
                    <td className="py-3">Account, notifications</td>
                    <td className="py-3">Until account deletion</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-xl font-semibold text-red-400 mt-6 mb-3">2.2 Data We DO NOT Collect</h3>
            <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-lg">
              <ul className="space-y-2 text-gray-300">
                <li>❌ Your browsing history (we only detect checkout pages)</li>
                <li>❌ Your shopping cart contents</li>
                <li>❌ Your payment information</li>
                <li>❌ Your personal identity documents</li>
                <li>❌ Your location (beyond country for code filtering)</li>
                <li>❌ Data from other browser tabs</li>
                <li>❌ Your passwords or login credentials</li>
              </ul>
            </div>
          </section>

          {/* SECTION 3: MOBILE APP ACCESSIBILITY SERVICE - CRITICAL FOR GOOGLE PLAY */}
          <section id="accessibility-service">
            <h2 className="text-2xl font-semibold mb-4">3. Mobile App - Accessibility Service (Android)</h2>
            
            {/* EXPLICIT STATEMENT REQUIRED BY GOOGLE PLAY */}
            <div className="bg-amber-500/10 border-2 border-amber-500/50 p-6 rounded-lg mb-6">
              <h3 className="text-xl font-bold text-amber-400 mb-4">
                ⚠️ Important Declaration - Accessibility Service Usage
              </h3>
              <p className="text-gray-200 text-lg leading-relaxed mb-4">
                <strong>ThriftShop uses Android's Accessibility Service EXCLUSIVELY to detect 
                promo code input fields in shopping applications and automatically insert 
                discount codes to help you save money.</strong>
              </p>
              <div className="bg-red-500/20 border border-red-500/50 p-4 rounded-lg">
                <p className="text-red-300 font-semibold mb-2">
                  🔒 We EXPLICITLY DO NOT:
                </p>
                <ul className="space-y-2 text-gray-300">
                  <li>❌ <strong>Read your emails</strong> or any messaging app content</li>
                  <li>❌ <strong>Access your passwords</strong> or login credentials</li>
                  <li>❌ <strong>View your credit card numbers</strong> or payment information</li>
                  <li>❌ <strong>Monitor your keystrokes</strong> outside of promo code fields</li>
                  <li>❌ <strong>Collect any personal or sensitive information</strong></li>
                  <li>❌ <strong>Track your activity</strong> across other applications</li>
                </ul>
              </div>
            </div>

            <p className="text-gray-300 mb-4">
              Our Accessibility Service works as follows:
            </p>
            
            <div className="space-y-4">
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-emerald-400">✅ What We DO</h4>
                <ul className="text-gray-400 text-sm mt-2 space-y-1">
                  <li>• Detect text input fields labeled as "promo", "coupon", "discount", "voucher"</li>
                  <li>• Insert promo codes into those specific fields only</li>
                  <li>• Work only in recognized shopping applications</li>
                </ul>
              </div>
              
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">How Detection Works</h4>
                <p className="text-gray-400 text-sm mt-1">
                  We scan view hierarchies for input fields with IDs or labels containing keywords 
                  like "promo", "coupon", "code", "voucher", "discount", "gutschein", "rabatt", etc. 
                  We do NOT read the content of any other fields.
                </p>
              </div>

              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">Data Transmitted</h4>
                <p className="text-gray-400 text-sm mt-1">
                  <strong>Zero personal data is transmitted.</strong> We only send anonymous statistics 
                  about whether a code worked (success/failure count), never any information about 
                  you, your device, or your activities.
                </p>
              </div>

              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">User Control</h4>
                <p className="text-gray-400 text-sm mt-1">
                  You can disable the Accessibility Service at any time in your device's 
                  Settings → Accessibility → ThriftShop. The app will continue to work 
                  (without auto-fill functionality).
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 4: BROWSER EXTENSION */}
          <section id="extension">
            <h2 className="text-2xl font-semibold mb-4">4. Browser Extension Privacy</h2>
            <p className="text-gray-300">
              Our browser extension requires certain permissions to function. Here's exactly what 
              each permission does:
            </p>
            
            <div className="space-y-4 mt-4">
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">activeTab</h4>
                <p className="text-gray-400 text-sm mt-1">
                  <strong>What it does:</strong> Allows us to detect when you're on a checkout page 
                  and find the promo code input field.
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  <strong>What we DON'T do:</strong> We don't read page content, form data, or 
                  anything else. We only look for checkout indicators and promo code fields.
                </p>
              </div>
              
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">storage</h4>
                <p className="text-gray-400 text-sm mt-1">
                  <strong>What it does:</strong> Stores your preferences (auto-apply on/off, 
                  language) locally on your device.
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  <strong>What we DON'T do:</strong> This data stays on your device. We don't 
                  upload your preferences to our servers.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 5: iOS SAFARI EXTENSION */}
          <section id="safari-extension">
            <h2 className="text-2xl font-semibold mb-4">5. iOS Safari Extension Privacy</h2>
            <p className="text-gray-300 mb-4">
              On iOS, ThriftShop works as a Safari Web Extension. Similar to our Android app:
            </p>
            
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-lg">
              <p className="text-emerald-400">
                <strong>The Safari Extension ONLY:</strong>
              </p>
              <ul className="text-gray-300 mt-2 space-y-1">
                <li>• Detects promo code input fields on shopping websites</li>
                <li>• Injects discount codes into those fields</li>
                <li>• Stores preferences locally on your device</li>
              </ul>
              <p className="text-gray-400 mt-4 text-sm">
                It cannot access other Safari tabs, your browsing history, passwords saved in 
                Safari, or any data outside of the active shopping page.
              </p>
            </div>
          </section>

          {/* SECTION 6: HOW WE USE DATA */}
          <section id="data-use">
            <h2 className="text-2xl font-semibold mb-4">6. How We Use Your Data</h2>
            <ul className="space-y-3 text-gray-300">
              <li>
                <strong>📊 Improve code rankings:</strong> Feedback helps us show the best codes first
              </li>
              <li>
                <strong>🔧 Fix bugs:</strong> Technical data helps us identify and fix issues
              </li>
              <li>
                <strong>📧 Communications:</strong> Send important updates (if you have an account)
              </li>
              <li>
                <strong>📈 Analytics:</strong> Understand how our service is used (anonymized)
              </li>
            </ul>
            <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-lg mt-4">
              <p className="text-amber-400">
                <strong>We NEVER use your data for:</strong> Targeted advertising, selling to 
                third parties, building personal profiles, or tracking you across the web.
              </p>
            </div>
          </section>

          {/* SECTION 7: DATA SHARING */}
          <section id="data-sharing">
            <h2 className="text-2xl font-semibold mb-4">7. Data Sharing</h2>
            <p className="text-gray-300">We may share data with:</p>
            <ul className="list-disc list-inside text-gray-300 mt-2 space-y-2">
              <li>
                <strong>Service providers:</strong> Hosting, analytics (all GDPR-compliant)
              </li>
              <li>
                <strong>Legal requirements:</strong> If required by law or valid legal process
              </li>
            </ul>
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-lg mt-4">
              <p className="text-emerald-400">
                <strong>🔒 We NEVER sell your data.</strong> Not to advertisers, not to data 
                brokers, not to anyone. Your data is not our product.
              </p>
            </div>
          </section>

          {/* SECTION 8: AFFILIATE TRACKING */}
          <section id="affiliate-tracking">
            <h2 className="text-2xl font-semibold mb-4">8. Affiliate Link Tracking</h2>
            <p className="text-gray-300">
              When you click an affiliate link, the merchant may place a cookie to track the 
              referral. This is standard affiliate marketing practice and is handled by the 
              merchant, not by ThriftShop.
            </p>
            <ul className="list-disc list-inside text-gray-300 mt-4 space-y-2">
              <li>We clearly mark affiliate links</li>
              <li>We track aggregate click counts (not individual users)</li>
              <li>The merchant's cookie policy applies to their site</li>
            </ul>
          </section>

          {/* SECTION 9: YOUR RIGHTS (GDPR) */}
          <section id="your-rights">
            <h2 className="text-2xl font-semibold mb-4">9. Your Rights (GDPR)</h2>
            <p className="text-gray-300">
              Under GDPR and similar regulations, you have the right to:
            </p>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">Access</h4>
                <p className="text-gray-400 text-sm">Request a copy of your data</p>
              </div>
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">Rectification</h4>
                <p className="text-gray-400 text-sm">Correct inaccurate data</p>
              </div>
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">Erasure</h4>
                <p className="text-gray-400 text-sm">Delete your data ("right to be forgotten")</p>
              </div>
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">Portability</h4>
                <p className="text-gray-400 text-sm">Export your data in a standard format</p>
              </div>
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">Objection</h4>
                <p className="text-gray-400 text-sm">Object to certain processing</p>
              </div>
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h4 className="font-semibold text-brand-purple">Withdraw Consent</h4>
                <p className="text-gray-400 text-sm">Withdraw consent at any time</p>
              </div>
            </div>
            <p className="text-gray-300 mt-4">
              To exercise these rights, contact:{' '}
              <a href="mailto:privacy@thriftshop.me" className="text-brand-purple hover:underline">
                privacy@thriftshop.me
              </a>
            </p>
          </section>

          {/* SECTION 10: DATA SECURITY */}
          <section id="security">
            <h2 className="text-2xl font-semibold mb-4">10. Data Security</h2>
            <p className="text-gray-300">We protect your data with:</p>
            <ul className="list-disc list-inside text-gray-300 mt-2 space-y-2">
              <li>HTTPS encryption for all data transmission</li>
              <li>Encrypted database storage</li>
              <li>Regular security audits</li>
              <li>Limited employee access to data</li>
              <li>GDPR-compliant hosting in the EU</li>
            </ul>
          </section>

          {/* SECTION 11: CHILDREN'S PRIVACY */}
          <section id="children">
            <h2 className="text-2xl font-semibold mb-4">11. Children's Privacy</h2>
            <p className="text-gray-300">
              ThriftShop is not intended for children under 16. We do not knowingly collect 
              data from children. If you believe we have collected data from a child, please 
              contact us immediately.
            </p>
          </section>

          {/* SECTION 12: INTERNATIONAL TRANSFERS */}
          <section id="transfers">
            <h2 className="text-2xl font-semibold mb-4">12. International Data Transfers</h2>
            <p className="text-gray-300">
              Our servers are located in the European Union. If you access our service from 
              outside the EU, your data will be transferred to and processed in the EU, which 
              has strong data protection laws.
            </p>
          </section>

          {/* SECTION 13: CHANGES */}
          <section id="changes">
            <h2 className="text-2xl font-semibold mb-4">13. Changes to This Policy</h2>
            <p className="text-gray-300">
              We may update this Privacy Policy from time to time. We will notify you of 
              significant changes via:
            </p>
            <ul className="list-disc list-inside text-gray-300 mt-2 space-y-2">
              <li>Email (if you have an account)</li>
              <li>In-app notification</li>
              <li>Notice on our website</li>
            </ul>
          </section>

          {/* SECTION 14: CONTACT */}
          <section id="contact">
            <h2 className="text-2xl font-semibold mb-4">14. Contact Us</h2>
            <div className="bg-dark-surface p-6 rounded-lg border border-dark-border">
              <p className="text-gray-300 mb-4">
                <strong>Data Controller:</strong> Qalam Software
              </p>
              <p className="text-gray-300">
                <strong>Email:</strong>{' '}
                <a href="mailto:privacy@thriftshop.me" className="text-brand-purple hover:underline">
                  privacy@thriftshop.me
                </a>
              </p>
              <p className="text-gray-300 mt-2">
                <strong>Website:</strong>{' '}
                <a href="https://thriftshop.me" className="text-brand-purple hover:underline">
                  thriftshop.me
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
                {/* ADD NEW VERSIONS HERE */}
              </tbody>
            </table>
          </section>

        </div>
      </main>
      <Footer />
    </>
  );
}
