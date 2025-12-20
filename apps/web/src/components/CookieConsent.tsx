'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

type ConsentState = {
  essential: boolean;
  functional: boolean;
  analytics: boolean;
};

const CONSENT_KEY = 'ts_consent';

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [consent, setConsent] = useState<ConsentState>({
    essential: true, // Always required
    functional: true,
    analytics: false,
  });

  useEffect(() => {
    // Check if user has already given consent
    const savedConsent = localStorage.getItem(CONSENT_KEY);
    if (!savedConsent) {
      setShowBanner(true);
    }
  }, []);

  const saveConsent = (consentState: ConsentState) => {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({
      ...consentState,
      timestamp: new Date().toISOString(),
    }));
    setShowBanner(false);

    // Apply consent (would typically integrate with analytics here)
    if (consentState.analytics) {
      console.log('Analytics enabled');
    }
  };

  const acceptAll = () => {
    const allConsent = { essential: true, functional: true, analytics: true };
    setConsent(allConsent);
    saveConsent(allConsent);
  };

  const acceptEssential = () => {
    const essentialOnly = { essential: true, functional: false, analytics: false };
    setConsent(essentialOnly);
    saveConsent(essentialOnly);
  };

  const savePreferences = () => {
    saveConsent(consent);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-dark-surface/95 backdrop-blur-sm border-t border-dark-border">
      <div className="max-w-6xl mx-auto">
        {!showDetails ? (
          // Simple banner
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex-1">
              <p className="text-gray-300">
                🍪 We use cookies to improve your experience. We <strong>don't show ads</strong> or{' '}
                <strong>sell your data</strong>.{' '}
                <Link href="/cookies" className="text-brand-purple hover:underline">
                  Learn more
                </Link>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDetails(true)}
                className="text-sm text-gray-400 hover:text-white transition"
              >
                Customize
              </button>
              <button
                onClick={acceptEssential}
                className="px-4 py-2 text-sm border border-dark-border rounded-lg hover:bg-dark-bg transition"
              >
                Essential Only
              </button>
              <button
                onClick={acceptAll}
                className="px-4 py-2 text-sm bg-brand-purple rounded-lg hover:bg-brand-purple/90 transition"
              >
                Accept All
              </button>
            </div>
          </div>
        ) : (
          // Detailed preferences
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Cookie Preferences</h3>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {/* Essential */}
              <div className="bg-dark-bg p-4 rounded-lg border border-dark-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-emerald-400">Essential</span>
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded">
                    Always On
                  </span>
                </div>
                <p className="text-sm text-gray-400">
                  Required for the website to function (session, language, theme).
                </p>
              </div>

              {/* Functional */}
              <div className="bg-dark-bg p-4 rounded-lg border border-dark-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-blue-400">Functional</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent.functional}
                      onChange={(e) => setConsent({ ...consent, functional: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                  </label>
                </div>
                <p className="text-sm text-gray-400">
                  Remembers your preferences like favorite stores.
                </p>
              </div>

              {/* Analytics */}
              <div className="bg-dark-bg p-4 rounded-lg border border-dark-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-amber-400">Analytics</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent.analytics}
                      onChange={(e) => setConsent({ ...consent, analytics: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>
                </div>
                <p className="text-sm text-gray-400">
                  Helps us improve with anonymous usage data.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={acceptEssential}
                className="px-4 py-2 text-sm border border-dark-border rounded-lg hover:bg-dark-bg transition"
              >
                Essential Only
              </button>
              <button
                onClick={savePreferences}
                className="px-4 py-2 text-sm bg-brand-purple rounded-lg hover:bg-brand-purple/90 transition"
              >
                Save Preferences
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
























