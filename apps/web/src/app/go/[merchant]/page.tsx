'use client';

import { useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';

/**
 * /go/[merchant] - Redirect to merchant with affiliate link
 * 
 * This route ensures affiliate cookie is deposited when user clicks "Shop Now"
 */
export default function GoPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const merchant = params.merchant as string;
  const code = searchParams.get('code');

  useEffect(() => {
    async function redirect() {
      try {
        // Get affiliate link from API
        const response = await fetch(
          `/api/affiliate/shop/${merchant}${code ? `?codeId=${code}` : ''}`
        );
        
        const data = await response.json();
        
        if (data.success && data.data?.url) {
          // Redirect to affiliate link
          window.location.href = data.data.url;
        } else {
          // Fallback: redirect to merchant domain
          window.location.href = `https://${merchant}`;
        }
      } catch (error) {
        console.error('Failed to get affiliate link:', error);
        // Fallback: redirect to merchant domain
        window.location.href = `https://${merchant}`;
      }
    }

    if (merchant) {
      redirect();
    }
  }, [merchant, code]);

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4">🔄</div>
        <h1 className="text-xl font-bold text-white mb-2">Redirecting...</h1>
        <p className="text-gray-400">Taking you to {merchant}</p>
      </div>
    </div>
  );
}
