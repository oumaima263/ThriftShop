'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Image from 'next/image';

/**
 * Affiliate Redirect Page
 * 
 * This page:
 * 1. Shows user which merchant they're going to
 * 2. Copies the promo code to clipboard
 * 3. Redirects through our affiliate link
 * 4. Tracks the click for analytics
 */

// Affiliate network configurations
const AFFILIATE_NETWORKS: Record<string, { format: string; publisherId: string }> = {
  awin: {
    format: 'https://www.awin1.com/cread.php?awinmid={merchant_id}&awinaffid={publisher_id}&ued={url}',
    publisherId: process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID || '2687410',
  },
  cj: {
    format: 'https://www.anrdoezrs.net/links/{publisher_id}/type/dlg/{merchant_id}?u={url}',
    publisherId: process.env.NEXT_PUBLIC_CJ_PUBLISHER_ID || '',
  },
};

// Merchant affiliate configurations with URL coupon support
const MERCHANT_AFFILIATES: Record<string, { 
  network: string; 
  merchantId: string; 
  url: string;
  couponParam?: string; // If set, code can be in URL
  checkoutUrl?: string; // Specific checkout URL
}> = {
  // Sites WITH coupon in URL support ✅
  'shein.com': { network: 'awin', merchantId: '50359', url: 'https://fr.shein.com', couponParam: '?couponCode={code}', checkoutUrl: 'https://fr.shein.com/cart' },
  'asos.com': { network: 'awin', merchantId: '14326', url: 'https://www.asos.com/fr/', couponParam: '?promocode={code}', checkoutUrl: 'https://www.asos.com/bag' },
  'boohoo.com': { network: 'awin', merchantId: '10180', url: 'https://fr.boohoo.com', couponParam: '?promo_code={code}' },
  'prettylittlething.com': { network: 'awin', merchantId: '10174', url: 'https://www.prettylittlething.fr', couponParam: '?coupon={code}' },
  'gymshark.com': { network: 'awin', merchantId: '18498', url: 'https://www.gymshark.com/fr', couponParam: '?discount={code}' },
  'hellofresh.fr': { network: 'awin', merchantId: '15325', url: 'https://www.hellofresh.fr', couponParam: '?c={code}', checkoutUrl: 'https://www.hellofresh.fr/plans' },
  'nordvpn.com': { network: 'cj', merchantId: '', url: 'https://nordvpn.com', couponParam: '?coupon={code}', checkoutUrl: 'https://nordvpn.com/checkout/' },
  'surfshark.com': { network: 'cj', merchantId: '', url: 'https://surfshark.com', couponParam: '?coupon={code}' },
  'hostinger.com': { network: 'awin', merchantId: '', url: 'https://www.hostinger.fr', couponParam: '?coupon={code}' },
  'deliveroo.fr': { network: 'awin', merchantId: '', url: 'https://deliveroo.fr', couponParam: '?promo_code={code}' },
  
  // Sites WITHOUT coupon in URL support (extension will inject)
  'zalando.com': { network: 'awin', merchantId: '14339', url: 'https://www.zalando.fr' },
  'zalando.fr': { network: 'awin', merchantId: '14339', url: 'https://www.zalando.fr' },
  'nike.com': { network: 'awin', merchantId: '19908', url: 'https://www.nike.com/fr/' },
  'hm.com': { network: 'awin', merchantId: '14340', url: 'https://www2.hm.com/fr_fr/' },
  'adidas.com': { network: 'awin', merchantId: '10341', url: 'https://www.adidas.fr' },
  'amazon.fr': { network: 'amazon', merchantId: '', url: 'https://www.amazon.fr' },
  'booking.com': { network: 'awin', merchantId: '6607', url: 'https://www.booking.com' },
  'sephora.fr': { network: 'awin', merchantId: '14290', url: 'https://www.sephora.fr' },
  'fnac.com': { network: 'awin', merchantId: '12498', url: 'https://www.fnac.com' },
  'cdiscount.com': { network: 'awin', merchantId: '12490', url: 'https://www.cdiscount.com' },
};

export default function AffiliateRedirectPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const merchant = params.merchant as string;
  const code = searchParams.get('code') || '';
  
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [codeInUrl, setCodeInUrl] = useState(false);

  useEffect(() => {
    // Generate affiliate URL with coupon in URL if supported
    const merchantConfig = MERCHANT_AFFILIATES[merchant];
    
    if (merchantConfig) {
      // Build target URL - with coupon in URL if supported
      let targetUrl = merchantConfig.checkoutUrl || merchantConfig.url;
      
      if (merchantConfig.couponParam && code) {
        // This merchant supports coupon in URL! 🎉
        targetUrl = targetUrl + merchantConfig.couponParam.replace('{code}', code);
        setCodeInUrl(true);
      }
      
      // Now wrap in affiliate link
      const network = AFFILIATE_NETWORKS[merchantConfig.network];
      
      // Only use affiliate link if we have both publisherId AND merchantId
      // Some affiliate networks require merchantId (like CJ, AWIN)
      const hasValidAffiliateConfig = network && 
        network.publisherId && 
        merchantConfig.merchantId; // Must have merchantId for valid affiliate URL
      
      if (hasValidAffiliateConfig) {
        const affiliateUrl = network.format
          .replace('{merchant_id}', merchantConfig.merchantId)
          .replace('{publisher_id}', network.publisherId)
          .replace('{url}', encodeURIComponent(targetUrl));
        setRedirectUrl(affiliateUrl);
      } else {
        // No valid affiliate configured (missing merchantId or publisherId)
        // Just redirect directly - we won't earn commission but user still gets the deal
        console.log('⚠️ No valid affiliate config for', merchant, '- direct link used');
        setRedirectUrl(targetUrl);
      }
    } else {
      // Unknown merchant, try direct URL
      setRedirectUrl(`https://${merchant}`);
    }

    // Copy code to clipboard
    if (code) {
      navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
      }).catch(() => {});
      
      // Try to communicate with ThriftShop extension
      // This stores the code so the extension can auto-fill it
      try {
        window.postMessage({
          type: 'THRIFTSHOP_STORE_CODE',
          payload: { code, merchant }
        }, '*');
        
        // Also try localStorage for backup
        localStorage.setItem('thriftshop_pending_code', JSON.stringify({
          code,
          merchant,
          timestamp: Date.now()
        }));
      } catch (e) {
        // Extension not installed or error, that's ok
      }
    }

    // Countdown and redirect
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [merchant, code]);

  // Redirect when countdown reaches 0
  useEffect(() => {
    if (countdown === 0 && redirectUrl) {
      // Track click (would be API call in production)
      console.log('Affiliate click:', { merchant, code, redirectUrl });
      
      // Redirect
      window.location.href = redirectUrl;
    }
  }, [countdown, redirectUrl, merchant, code]);

  const merchantName = merchant.split('.')[0].charAt(0).toUpperCase() + merchant.split('.')[0].slice(1);
  const merchantConfig = MERCHANT_AFFILIATES[merchant];

  return (
    <main className="min-h-screen bg-dark-bg flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-dark-surface rounded-2xl p-8 text-center border border-dark-border">
        {/* Logo */}
        <div className="mb-6">
          <div className="w-20 h-20 mx-auto bg-white rounded-2xl p-2 shadow-lg mb-4">
            <Image
              src={`https://logo.clearbit.com/${merchant}`}
              alt={merchantName}
              width={64}
              height={64}
              className="rounded-lg"
            />
          </div>
          <h1 className="text-2xl font-bold text-white">
            Redirection vers {merchantName}
          </h1>
        </div>

        {/* Code copied notification */}
        {code && (
          <div className={`mb-6 p-4 rounded-xl ${codeInUrl ? 'bg-emerald-500/20 border border-emerald-500/30' : copied ? 'bg-emerald-500/20 border border-emerald-500/30' : 'bg-dark-bg'}`}>
            <div className="text-sm text-gray-400 mb-2">
              {codeInUrl 
                ? '🎉 Code sera appliqué automatiquement!' 
                : copied 
                  ? '✅ Code copié dans le presse-papier!' 
                  : 'Code promo:'}
            </div>
            <div className="text-3xl font-mono font-bold text-brand-purple">
              {code}
            </div>
            {codeInUrl && (
              <div className="text-xs text-emerald-400 mt-2">
                Ce site supporte l'application automatique du code ✨
              </div>
            )}
          </div>
        )}

        {/* Countdown */}
        <div className="mb-6">
          <div className="text-6xl font-bold text-brand-purple mb-2">
            {countdown}
          </div>
          <p className="text-gray-400">
            Redirection automatique...
          </p>
        </div>

        {/* Manual redirect button */}
        <a
          href={redirectUrl || '#'}
          className="block w-full py-4 bg-brand-purple text-white font-bold rounded-xl hover:bg-brand-purple-dark transition mb-4"
        >
          Aller sur {merchantName} maintenant →
        </a>

        {/* Instructions */}
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-left">
          <div className="font-semibold text-amber-400 mb-2">📋 Comment utiliser le code:</div>
          <ol className="text-sm text-gray-400 space-y-1">
            <li>1. Le code <strong className="text-white">{code}</strong> a été copié</li>
            <li>2. Ajoutez des articles à votre panier</li>
            <li>3. Collez le code au moment du paiement</li>
            <li>4. Profitez de votre réduction! 🎉</li>
          </ol>
        </div>

        {/* Affiliate disclosure */}
        <p className="mt-6 text-xs text-gray-600">
          💜 Ce lien est un lien affilié. Si vous achetez, ThriftShop peut recevoir une commission sans frais supplémentaires pour vous.
        </p>
      </div>
    </main>
  );
}

