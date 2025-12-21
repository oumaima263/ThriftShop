import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { CookieConsent } from '@/components/CookieConsent';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://thriftshop.me'),
  title: {
    default: 'ThriftShop - Codes Promo & Réductions Europe 🎫 | Économisez Maintenant',
    template: '%s | ThriftShop'
  },
  description: 'Trouvez les meilleurs codes promo pour vos boutiques préférées en Europe. Extension gratuite qui applique automatiquement les réductions. Zalando, ASOS, Amazon et +3000 marques. 100% gratuit, sans inscription.',
  keywords: [
    'codes promo', 'coupons', 'réduction', 'discount', 'bon de réduction',
    'code promo Zalando', 'code promo ASOS', 'code promo Amazon',
    'codes promo France', 'codes promo Europe', 'économies',
    'extension code promo', 'promo codes Europe', 'coupon codes',
    'réductions en ligne', 'bon plans', 'promotion', 'soldes',
    'ThriftShop', 'codes influenceurs', 'codes créateurs'
  ],
  authors: [{ name: 'Qalam Software', url: 'https://qalam-software.fr' }],
  creator: 'Qalam Software',
  publisher: 'ThriftShop',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'ThriftShop - Meilleurs Codes Promo Europe',
    description: 'Économisez sur vos achats avec notre extension gratuite. +3000 marques, codes vérifiés, 100% gratuit.',
    url: 'https://thriftshop.me',
    siteName: 'ThriftShop',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ThriftShop - Codes Promo Europe',
      },
    ],
    locale: 'fr_FR',
    alternateLocale: ['en_GB', 'de_DE', 'es_ES', 'it_IT'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ThriftShop - Codes Promo Europe 🎫',
    description: 'Extension gratuite pour économiser sur tous vos achats en ligne!',
    images: ['/og-image.png'],
    creator: '@thriftshop',
  },
  icons: {
    icon: '/favicon.png',
    apple: '/icon-192.png',
  },
  alternates: {
    canonical: 'https://thriftshop.me',
    languages: {
      'fr-FR': 'https://thriftshop.me',
      'en-GB': 'https://thriftshop.me/en',
      'de-DE': 'https://thriftshop.me/de',
    },
  },
  verification: {
    google: 'verification-code-here', // Add your Google Search Console code
  },
  category: 'shopping',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://thriftshop.me/#website',
        url: 'https://thriftshop.me',
        name: 'ThriftShop',
        description: 'Codes promo et réductions pour toute l\'Europe',
        publisher: { '@id': 'https://thriftshop.me/#organization' },
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://thriftshop.me/codes?search={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Organization',
        '@id': 'https://thriftshop.me/#organization',
        name: 'ThriftShop',
        url: 'https://thriftshop.me',
        logo: 'https://thriftshop.me/logo.png',
        sameAs: [
          'https://twitter.com/thriftshop',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          email: 'contact@qalamsoftware.fr',
          contactType: 'customer service',
          availableLanguage: ['French', 'English'],
        },
      },
    ],
  };

  return (
    <html lang="fr" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Bangers&display=swap" rel="stylesheet" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${inter.className} bg-dark-bg text-white min-h-screen`}>
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}


