/**
 * DealDrop Extension Popup
 * Shows available codes for current site and user stats
 */

import React, { useEffect, useState } from 'react';
import type { PromoCode } from '@dealdrop/shared';

interface Stats {
  totalSavings: number;
  codesApplied: number;
}

interface Settings {
  autoApply: boolean;
  showNotifications: boolean;
  locale: string;
}

export function Popup() {
  const [codes, setCodes] = useState<PromoCode[]>([]);
  const [stats, setStats] = useState<Stats>({ totalSavings: 0, codesApplied: 0 });
  const [settings, setSettings] = useState<Settings>({
    autoApply: true,
    showNotifications: true,
    locale: 'en',
  });
  const [currentDomain, setCurrentDomain] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      // Get current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const url = new URL(tab.url || '');
      const domain = url.hostname.replace('www.', '');
      setCurrentDomain(domain);

      // Get codes for current site
      const codesResponse = await chrome.runtime.sendMessage({
        type: 'GET_CODES',
        payload: { domain },
      });
      setCodes(codesResponse.codes || []);

      // Get stats
      const statsResponse = await chrome.runtime.sendMessage({ type: 'GET_STATS' });
      setStats(statsResponse);

      // Get settings
      const settingsResponse = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
      setSettings(settingsResponse);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function copyCode(code: string) {
    await navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  }

  async function toggleAutoApply() {
    const newSettings = { ...settings, autoApply: !settings.autoApply };
    setSettings(newSettings);
    await chrome.runtime.sendMessage({
      type: 'UPDATE_SETTINGS',
      payload: newSettings,
    });
  }

  if (loading) {
    return (
      <div className="popup loading">
        <div className="spinner" />
        <p>Loading codes...</p>
      </div>
    );
  }

  return (
    <div className="popup">
      {/* Header */}
      <header className="popup-header">
        <div className="logo">
          <span className="logo-icon">🎫</span>
          <span className="logo-text">ThriftShop</span>
        </div>
        <div className="stats">
          <div className="stat">
            <span className="stat-value">€{stats.totalSavings.toFixed(2)}</span>
            <span className="stat-label">Saved</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats.codesApplied}</span>
            <span className="stat-label">Codes</span>
          </div>
        </div>
      </header>

      {/* Current Site */}
      <section className="current-site">
        <h3>
          {currentDomain ? (
            <>Codes for <strong>{currentDomain}</strong></>
          ) : (
            'No site detected'
          )}
        </h3>
      </section>

      {/* Codes List */}
      <section className="codes-section">
        {codes.length > 0 ? (
          <ul className="codes-list">
            {codes.map((code) => (
              <li key={code.id} className="code-item">
                <div className="code-info">
                  <span className="code-value">{code.code}</span>
                  <span className="code-discount">
                    {code.discountType === 'PERCENTAGE' 
                      ? `${code.discountValue}% off`
                      : code.discountType === 'FREE_SHIPPING'
                      ? 'Free shipping'
                      : `€${code.discountValue} off`
                    }
                  </span>
                  {code.description && (
                    <span className="code-description">{code.description}</span>
                  )}
                  {code.successRate !== undefined && code.successRate > 0 && (
                    <span className="code-rate">
                      {Math.round(code.successRate * 100)}% success rate
                    </span>
                  )}
                </div>
                <button 
                  className={`copy-btn ${copied === code.code ? 'copied' : ''}`}
                  onClick={() => copyCode(code.code)}
                >
                  {copied === code.code ? '✓' : 'Copy'}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="no-codes">
            <span className="no-codes-icon">😔</span>
            <p>No codes found for this site</p>
            <a href="https://dealdrop.eu/submit" target="_blank" rel="noopener noreferrer">
              Submit a code
            </a>
          </div>
        )}
      </section>

      {/* Settings */}
      <section className="settings-section">
        <label className="setting">
          <input
            type="checkbox"
            checked={settings.autoApply}
            onChange={toggleAutoApply}
          />
          <span>Auto-apply best code</span>
        </label>
      </section>

      {/* Footer */}
      <footer className="popup-footer">
        <a href="https://thriftshop.me" target="_blank" rel="noopener noreferrer">
          thriftshop.me
        </a>
        <span>•</span>
        <a href="chrome://extensions/?options=thriftshop" target="_blank" rel="noopener noreferrer">
          Settings
        </a>
      </footer>
    </div>
  );
}

