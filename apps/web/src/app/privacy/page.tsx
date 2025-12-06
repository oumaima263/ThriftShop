import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata = {
  title: 'Privacy Policy - ThriftShop',
  description: 'ThriftShop privacy policy. We respect your privacy and never sell your data.',
};

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
        <p className="text-gray-400 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="prose prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">Our Commitment to Privacy</h2>
            <p className="text-gray-300">
              At ThriftShop, we believe in complete transparency. Your privacy is our priority, 
              and we are committed to protecting your personal information. This policy explains 
              what data we collect, how we use it, and your rights regarding your information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">What We Collect</h2>
            <div className="bg-dark-surface p-6 rounded-lg border border-dark-border">
              <h3 className="font-semibold text-emerald-400 mb-2">✅ We DO collect:</h3>
              <ul className="list-disc list-inside text-gray-300 space-y-1">
                <li>Anonymous usage statistics (which codes are popular)</li>
                <li>Code feedback (did it work or not - anonymized)</li>
                <li>Your preferences (favorite stores, language setting)</li>
                <li>Basic device info for bug fixing (browser type, OS)</li>
              </ul>
            </div>
            <div className="bg-dark-surface p-6 rounded-lg border border-dark-border mt-4">
              <h3 className="font-semibold text-red-400 mb-2">❌ We DO NOT collect:</h3>
              <ul className="list-disc list-inside text-gray-300 space-y-1">
                <li>Your personal shopping history</li>
                <li>Your payment information</li>
                <li>Your browsing history</li>
                <li>Your personal identity information</li>
                <li>Data from websites you visit (except checkout detection)</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Browser Extension Permissions</h2>
            <p className="text-gray-300 mb-4">
              Our browser extension requires certain permissions to work. Here's why:
            </p>
            <div className="space-y-4">
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h3 className="font-semibold text-brand-purple">activeTab</h3>
                <p className="text-gray-400 text-sm">To detect checkout pages and find promo code input fields</p>
              </div>
              <div className="bg-dark-surface p-4 rounded-lg border border-dark-border">
                <h3 className="font-semibold text-brand-purple">storage</h3>
                <p className="text-gray-400 text-sm">To save your preferences locally on your device</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Data Selling</h2>
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-lg">
              <p className="text-emerald-400 font-semibold text-lg">
                🔒 We NEVER sell your personal data. Period.
              </p>
              <p className="text-gray-300 mt-2">
                We may share anonymized, aggregated statistics with partners (like "20% of users 
                prefer fashion codes"), but this data can never be traced back to you.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Affiliate Links</h2>
            <p className="text-gray-300">
              Some codes on ThriftShop are affiliate links. When you make a purchase through 
              these links, we may earn a small commission at no extra cost to you. We are 
              always transparent about this:
            </p>
            <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
              <li>Affiliate links are clearly marked</li>
              <li>Your purchase price is never affected</li>
              <li>Affiliate status does not affect how we rank codes</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Your Rights (GDPR)</h2>
            <p className="text-gray-300 mb-4">
              As a European service, we comply with GDPR. You have the right to:
            </p>
            <ul className="list-disc list-inside text-gray-300 space-y-1">
              <li>Access your data</li>
              <li>Request deletion of your data</li>
              <li>Export your data</li>
              <li>Opt out of analytics</li>
            </ul>
            <p className="text-gray-300 mt-4">
              Contact us at <a href="mailto:privacy@thriftshop.me" className="text-brand-purple hover:underline">privacy@thriftshop.me</a> for any privacy requests.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact</h2>
            <p className="text-gray-300">
              Questions about our privacy practices? Email us at{' '}
              <a href="mailto:privacy@thriftshop.me" className="text-brand-purple hover:underline">
                privacy@thriftshop.me
              </a>
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}


