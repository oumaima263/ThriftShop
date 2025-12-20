'use client';

import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Extension } from '@/components/Extension';
import { MobileApps } from '@/components/MobileApps';

export default function ExtensionPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <Extension />
      <MobileApps />
      <Footer />
    </main>
  );
}

















