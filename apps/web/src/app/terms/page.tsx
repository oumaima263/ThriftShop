import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata = {
  title: 'Terms of Service - ThriftShop',
  description: 'ThriftShop terms of service and conditions of use.',
};

// ====================================================
// UPDATE THIS DATE WHEN TERMS CHANGE
const LAST_UPDATED = '2024-12-06';
const VERSION = '1.0';
// ====================================================

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-4">Terms of Service</h1>
        <p className="text-gray-400 mb-2">Last updated: {LAST_UPDATED}</p>
        <p className="text-gray-500 text-sm mb-8">Version {VERSION}</p>

        <div className="prose prose-invert max-w-none space-y-8">
          
          {/* SECTION 1: ACCEPTANCE */}
          <section id="acceptance">
            <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-300">
              By accessing or using ThriftShop ("Service"), including our website at thriftshop.me, 
              browser extension, and mobile applications, you agree to be bound by these Terms of 
              Service ("Terms"). If you do not agree to these Terms, do not use the Service.
            </p>
            <p className="text-gray-300 mt-4">
              We reserve the right to modify these Terms at any time. We will notify users of 
              significant changes via email or in-app notification. Your continued use of the 
              Service after changes constitutes acceptance of the modified Terms.
            </p>
          </section>

          {/* SECTION 2: SERVICE DESCRIPTION */}
          <section id="service">
            <h2 className="text-2xl font-semibold mb-4">2. Service Description</h2>
            <p className="text-gray-300">ThriftShop provides:</p>
            <ul className="list-disc list-inside text-gray-300 mt-2 space-y-2">
              <li><strong>Promo Code Aggregation:</strong> We collect and display promotional codes from various sources</li>
              <li><strong>Browser Extension:</strong> Automatic detection and application of promo codes at checkout</li>
              <li><strong>Mobile Application:</strong> Browse and copy promo codes on mobile devices</li>
              <li><strong>Code Verification:</strong> Community feedback on code success rates</li>
            </ul>
            <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-lg mt-4">
              <p className="text-amber-400">
                <strong>⚠️ Disclaimer:</strong> We do not guarantee that any promo code will work. 
                Codes may expire, have restrictions, or be limited to certain users. Always verify 
                terms on the merchant's website.
              </p>
            </div>
          </section>

          {/* SECTION 3: USER ACCOUNTS */}
          <section id="accounts">
            <h2 className="text-2xl font-semibold mb-4">3. User Accounts</h2>
            <p className="text-gray-300">
              ThriftShop can be used without creating an account. However, some features may 
              require account creation:
            </p>
            <ul className="list-disc list-inside text-gray-300 mt-2 space-y-2">
              <li>Submitting promo codes</li>
              <li>Saving favorite stores</li>
              <li>Tracking your savings history</li>
              <li>Earning rewards points</li>
            </ul>
            <p className="text-gray-300 mt-4">
              You are responsible for maintaining the confidentiality of your account credentials 
              and for all activities under your account.
            </p>
          </section>

          {/* SECTION 4: ACCEPTABLE USE */}
          <section id="acceptable-use">
            <h2 className="text-2xl font-semibold mb-4">4. Acceptable Use</h2>
            <p className="text-gray-300">You agree NOT to:</p>
            <ul className="list-disc list-inside text-gray-300 mt-2 space-y-2">
              <li>Submit fake, invalid, or fraudulent promo codes</li>
              <li>Attempt to manipulate code success rates or feedback</li>
              <li>Use automated systems to scrape our data without permission</li>
              <li>Interfere with or disrupt the Service</li>
              <li>Violate any applicable laws or regulations</li>
              <li>Infringe on intellectual property rights</li>
              <li>Harass, abuse, or harm other users</li>
            </ul>
            <p className="text-gray-300 mt-4">
              Violation of these terms may result in account suspension or termination.
            </p>
          </section>

          {/* SECTION 5: AFFILIATE DISCLOSURE */}
          <section id="affiliate">
            <h2 className="text-2xl font-semibold mb-4">5. Affiliate Relationships</h2>
            <div className="bg-brand-purple/10 border border-brand-purple/30 p-4 rounded-lg">
              <p className="text-gray-300">
                <strong>🤝 Transparency Notice:</strong> ThriftShop participates in affiliate 
                marketing programs. When you click certain links and make purchases, we may 
                earn a commission at no additional cost to you.
              </p>
            </div>
            <p className="text-gray-300 mt-4">Key points about our affiliate relationships:</p>
            <ul className="list-disc list-inside text-gray-300 mt-2 space-y-2">
              <li>Affiliate links are clearly marked</li>
              <li>Your purchase price is never affected by our commission</li>
              <li>We display codes based on quality, not commission potential</li>
              <li>Many codes are non-affiliate, shared purely to help you save</li>
            </ul>
          </section>

          {/* SECTION 6: INTELLECTUAL PROPERTY */}
          <section id="ip">
            <h2 className="text-2xl font-semibold mb-4">6. Intellectual Property</h2>
            <p className="text-gray-300">
              The ThriftShop name, logo, website design, and original content are owned by 
              Qalam Software and protected by intellectual property laws.
            </p>
            <p className="text-gray-300 mt-4">
              Promo codes displayed on our platform are the property of their respective merchants. 
              We aggregate publicly available codes and user-submitted codes for informational purposes.
            </p>
          </section>

          {/* SECTION 7: USER CONTENT */}
          <section id="user-content">
            <h2 className="text-2xl font-semibold mb-4">7. User-Submitted Content</h2>
            <p className="text-gray-300">
              When you submit promo codes or feedback, you grant ThriftShop a non-exclusive, 
              royalty-free, worldwide license to use, display, and distribute that content.
            </p>
            <p className="text-gray-300 mt-4">
              You represent that you have the right to share any content you submit and that 
              it does not violate any third-party rights.
            </p>
          </section>

          {/* SECTION 8: DISCLAIMERS */}
          <section id="disclaimers">
            <h2 className="text-2xl font-semibold mb-4">8. Disclaimers</h2>
            <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
              <p className="text-gray-300">
                THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. WE DO NOT GUARANTEE:
              </p>
              <ul className="list-disc list-inside text-gray-400 mt-2 space-y-1">
                <li>That promo codes will work or provide stated discounts</li>
                <li>Continuous, uninterrupted access to the Service</li>
                <li>Accuracy of success rate statistics</li>
                <li>Compatibility with all websites or applications</li>
              </ul>
            </div>
          </section>

          {/* SECTION 9: LIMITATION OF LIABILITY */}
          <section id="liability">
            <h2 className="text-2xl font-semibold mb-4">9. Limitation of Liability</h2>
            <p className="text-gray-300">
              To the maximum extent permitted by law, ThriftShop and its operators shall not be 
              liable for any indirect, incidental, special, consequential, or punitive damages 
              arising from your use of the Service.
            </p>
            <p className="text-gray-300 mt-4">
              Our total liability shall not exceed the amount you paid to us (if any) in the 
              12 months preceding the claim.
            </p>
          </section>

          {/* SECTION 10: TERMINATION */}
          <section id="termination">
            <h2 className="text-2xl font-semibold mb-4">10. Termination</h2>
            <p className="text-gray-300">
              We may suspend or terminate your access to the Service at any time, for any reason, 
              without notice. You may stop using the Service at any time.
            </p>
            <p className="text-gray-300 mt-4">
              Upon termination, your right to use the Service ceases immediately. Provisions that 
              by their nature should survive termination shall survive.
            </p>
          </section>

          {/* SECTION 11: GOVERNING LAW */}
          <section id="governing-law">
            <h2 className="text-2xl font-semibold mb-4">11. Governing Law</h2>
            <p className="text-gray-300">
              These Terms are governed by the laws of the European Union and the applicable laws 
              of France, without regard to conflict of law principles.
            </p>
            <p className="text-gray-300 mt-4">
              Any disputes shall be resolved in the courts of Paris, France, unless otherwise 
              required by applicable consumer protection laws.
            </p>
          </section>

          {/* SECTION 12: CONTACT */}
          <section id="contact">
            <h2 className="text-2xl font-semibold mb-4">12. Contact Us</h2>
            <p className="text-gray-300">
              For questions about these Terms, please contact us:
            </p>
            <div className="bg-dark-surface p-4 rounded-lg border border-dark-border mt-4">
              <p className="text-gray-300">
                <strong>Email:</strong>{' '}
                <a href="mailto:legal@thriftshop.me" className="text-brand-purple hover:underline">
                  legal@thriftshop.me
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
























