'use client';

import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import Link from 'next/link';
import { Categories } from '@/components/Categories';

export default function CategoriesPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-black mb-4 bg-gradient-to-r from-brand-purple to-brand-teal bg-clip-text text-transparent">
            Catégories
          </h1>
          <p className="text-gray-400 text-lg">
            Parcourez les codes promo par catégorie
          </p>
        </div>
        <Categories />
      </div>
      <Footer />
    </main>
  );
}

















