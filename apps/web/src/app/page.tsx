import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { FeaturedCodes } from '@/components/FeaturedCodes';
import { Categories } from '@/components/Categories';
import { HowItWorks } from '@/components/HowItWorks';
import { Stats } from '@/components/Stats';
import { Extension } from '@/components/Extension';
import { MobileApps } from '@/components/MobileApps';
import { Testimonials } from '@/components/Testimonials';
import { TrustSection } from '@/components/TrustSection';
import { InspirationSection } from '@/components/InspirationSection';
import { FAQ } from '@/components/FAQ';
import { Footer } from '@/components/Footer';

export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <Hero />
      <Stats />
      <FeaturedCodes />
      <Categories />
      <HowItWorks />
      <Extension />
      <MobileApps />
      <Testimonials />
      <TrustSection />
      <InspirationSection />
      <FAQ />
      <Footer />
    </main>
  );
}


