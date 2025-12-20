import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { CookieConsent } from '@/components/CookieConsent';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://thriftshop.me'),
  title: 'ThriftShop - Where Coupons Are King! 🎫',
  description: 'Pop some tags and never miss a discount! Find the best promo codes for European stores. Auto-apply codes at checkout with our browser extension.',
  keywords: 'promo codes, coupons, discount codes, Europe, savings, ThriftShop',
  authors: [{ name: 'Qalam Software' }],
  openGraph: {
    title: 'ThriftShop - Where Coupons Are King!',
    description: 'Pop some tags and never miss a discount! Find the best promo codes for European stores.',
    url: 'https://thriftshop.me',
    siteName: 'ThriftShop',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ThriftShop - Where Coupons Are King',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ThriftShop - Where Coupons Are King!',
    description: 'Pop some tags and never miss a discount!',
    images: ['/og-image.png'],
  },
  icons: {
    icon: '/favicon.png',
    apple: '/icon-192.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Bangers&display=swap" rel="stylesheet" />
      </head>
      <body className={`${inter.className} bg-dark-bg text-white min-h-screen`}>
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}


