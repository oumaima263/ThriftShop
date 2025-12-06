'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, Search, Ticket } from 'lucide-react';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-dark-bg/80 backdrop-blur-lg border-b border-dark-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <Image
              src="/logo.png"
              alt="ThriftShop"
              width={40}
              height={40}
              className="rounded-lg"
            />
            <div className="hidden sm:block">
              <span className="font-display text-2xl text-brand-purple">THRIFT</span>
              <span className="font-display text-2xl text-brand-teal">SHOP</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/codes" className="text-gray-300 hover:text-white transition">
              Codes
            </Link>
            <Link href="/codes?category=Fashion" className="text-gray-300 hover:text-white transition">
              Fashion
            </Link>
            <Link href="/codes?category=Electronics" className="text-gray-300 hover:text-white transition">
              Tech
            </Link>
            <Link href="#extension" className="text-gray-300 hover:text-white transition">
              Extension
            </Link>
          </nav>

          {/* Search & CTA */}
          <div className="hidden md:flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-white transition">
              <Search size={20} />
            </button>
            <Link
              href="/extension"
              className="btn-primary flex items-center gap-2"
            >
              <Ticket size={18} />
              Get Extension
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden py-4 border-t border-dark-border">
            <div className="flex flex-col gap-4">
              <Link href="/codes" className="text-gray-300 hover:text-white transition py-2">
                All Codes
              </Link>
              <Link href="/codes?category=Fashion" className="text-gray-300 hover:text-white transition py-2">
                Fashion
              </Link>
              <Link href="/codes?category=Electronics" className="text-gray-300 hover:text-white transition py-2">
                Tech
              </Link>
              <Link href="#extension" className="btn-primary text-center mt-2">
                Get Extension
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}



