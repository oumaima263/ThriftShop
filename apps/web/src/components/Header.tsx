'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, Search, Ticket, Globe } from 'lucide-react';

const LANGUAGES = [
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'nl', name: 'Nederlands', flag: '🇳🇱' },
  { code: 'pl', name: 'Polski', flag: '🇵🇱' },
  { code: 'cs', name: 'Čeština', flag: '🇨🇿' },
  { code: 'ro', name: 'Română', flag: '🇷🇴' },
  { code: 'hu', name: 'Magyar', flag: '🇭🇺' },
  { code: 'el', name: 'Ελληνικά', flag: '🇬🇷' },
  { code: 'sv', name: 'Svenska', flag: '🇸🇪' },
  { code: 'da', name: 'Dansk', flag: '🇩🇰' },
  { code: 'fi', name: 'Suomi', flag: '🇫🇮' },
  { code: 'no', name: 'Norsk', flag: '🇳🇴' },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('fr');

  const handleLanguageChange = (code: string) => {
    setCurrentLang(code);
    setIsLangOpen(false);
    // Store preference
    if (typeof window !== 'undefined') {
      localStorage.setItem('thriftshop-lang', code);
    }
  };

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
            {/* Stores link hidden temporarily */}
            {/* <Link href="/stores" className="text-gray-300 hover:text-white transition">
              Stores
            </Link> */}
            <Link href="/categories" className="text-gray-300 hover:text-white transition">
              Categories
            </Link>
            <Link href="/submit" className="text-gray-300 hover:text-white transition">
              Submit Code
            </Link>
            <Link href="/extension" className="text-gray-300 hover:text-white transition">
              Extension
            </Link>
          </nav>

          {/* Search, Language & CTA */}
          <div className="hidden md:flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-white transition" aria-label="Search">
              <Search size={20} />
            </button>
            
            {/* Language Selector */}
            <div className="relative">
              <button 
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-1 p-2 text-gray-400 hover:text-white transition"
              >
                <Globe size={18} />
                <span className="text-sm uppercase">{currentLang}</span>
              </button>
              {isLangOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-dark-surface border border-dark-border rounded-lg shadow-xl z-50">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`w-full px-4 py-2 text-left flex items-center gap-2 hover:bg-dark-border transition ${
                        currentLang === lang.code ? 'text-brand-purple' : 'text-gray-300'
                      }`}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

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
              {/* Stores link hidden temporarily */}
              {/* <Link href="/stores" className="text-gray-300 hover:text-white transition py-2">
                Stores
              </Link> */}
              <Link href="/categories" className="text-gray-300 hover:text-white transition py-2">
                Categories
              </Link>
              <Link href="/submit" className="text-gray-300 hover:text-white transition py-2">
                Submit Code
              </Link>
              
              {/* Mobile Language Selector */}
              <div className="flex items-center gap-2 py-2">
                <Globe size={18} className="text-gray-400" />
                <span className="text-gray-400">Language:</span>
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`px-2 py-1 rounded text-sm ${
                      currentLang === lang.code 
                        ? 'bg-brand-purple text-white' 
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {lang.flag}
                  </button>
                ))}
              </div>
              
              <Link href="/extension" className="btn-primary text-center mt-2">
                Get Extension
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
