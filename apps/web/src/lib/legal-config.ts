/**
 * ====================================================
 * LEGAL DOCUMENTS CONFIGURATION
 * ====================================================
 * 
 * Update this file when you add new features that affect:
 * - Data collection (Privacy Policy)
 * - Cookies or storage (Cookie Policy)
 * - Terms of use (Terms of Service)
 * 
 * HOW TO UPDATE:
 * 1. Increment the version number
 * 2. Update the LAST_UPDATED date
 * 3. Add an entry to the VERSION_HISTORY
 * 4. Update the relevant COOKIES or DATA_COLLECTED sections
 */

// ====================================================
// DOCUMENT VERSIONS
// Increment when making changes to legal documents
// ====================================================
export const LEGAL_VERSIONS = {
  terms: '1.0',
  privacy: '1.0',
  cookies: '1.0',
  lastUpdated: '2024-12-06',
};

// ====================================================
// VERSION HISTORY
// Add entries here when updating legal documents
// ====================================================
export const VERSION_HISTORY = {
  terms: [
    { version: '1.0', date: '2024-12-06', changes: 'Initial version' },
    // Add new versions here:
    // { version: '1.1', date: '2025-01-15', changes: 'Added premium subscription terms' },
  ],
  privacy: [
    { version: '1.0', date: '2024-12-06', changes: 'Initial version' },
    // Add new versions here:
    // { version: '1.1', date: '2025-01-15', changes: 'Added analytics provider disclosure' },
  ],
  cookies: [
    { version: '1.0', date: '2024-12-06', changes: 'Initial version' },
    // Add new versions here:
    // { version: '1.1', date: '2025-01-15', changes: 'Added chat widget cookie' },
  ],
};

// ====================================================
// COOKIES REGISTRY
// Add new cookies here when implementing features
// ====================================================
export const COOKIES = {
  essential: [
    {
      name: 'ts_session',
      purpose: 'Maintains your session',
      duration: 'Session',
    },
    {
      name: 'ts_locale',
      purpose: 'Remembers your language preference',
      duration: '1 year',
    },
    {
      name: 'ts_consent',
      purpose: 'Stores your cookie consent choice',
      duration: '1 year',
    },
    {
      name: 'ts_theme',
      purpose: 'Remembers dark/light mode preference',
      duration: '1 year',
    },
    // Add new essential cookies here:
    // { name: 'ts_auth', purpose: 'Authentication token', duration: '30 days' },
  ],
  functional: [
    {
      name: 'ts_favorites',
      purpose: 'Stores your favorite stores (if not logged in)',
      duration: '1 year',
    },
    {
      name: 'ts_recent',
      purpose: 'Remembers recently viewed codes',
      duration: '30 days',
    },
    // Add new functional cookies here:
    // { name: 'ts_cart', purpose: 'Remembers items for later', duration: '7 days' },
  ],
  analytics: [
    {
      name: '_ts_analytics',
      purpose: 'Anonymous usage statistics',
      duration: '1 year',
    },
    {
      name: '_ts_id',
      purpose: 'Anonymous visitor ID',
      duration: '1 year',
    },
    // Add new analytics cookies here:
    // { name: '_ts_experiment', purpose: 'A/B testing variant', duration: '30 days' },
  ],
};

// ====================================================
// DATA COLLECTED REGISTRY
// Add new data types here when implementing features
// ====================================================
export const DATA_COLLECTED = {
  collected: [
    {
      type: 'Anonymous usage stats',
      purpose: 'Improve code rankings',
      retention: 'Aggregated, indefinite',
    },
    {
      type: 'Code feedback (worked/didn\'t work)',
      purpose: 'Calculate success rates',
      retention: 'Indefinite',
    },
    {
      type: 'Favorite stores (if logged in)',
      purpose: 'Personalization',
      retention: 'Until account deletion',
    },
    {
      type: 'Language preference',
      purpose: 'Display content in your language',
      retention: 'Until changed/deleted',
    },
    {
      type: 'Device type & browser',
      purpose: 'Bug fixing, compatibility',
      retention: '30 days',
    },
    {
      type: 'Email (if provided)',
      purpose: 'Account, notifications',
      retention: 'Until account deletion',
    },
    // Add new data types here:
    // { type: 'Search history', purpose: 'Improve search', retention: '30 days' },
  ],
  notCollected: [
    'Your browsing history (we only detect checkout pages)',
    'Your shopping cart contents',
    'Your payment information',
    'Your personal identity documents',
    'Your location (beyond country for code filtering)',
    'Data from other browser tabs',
    'Your passwords or login credentials',
    // Add new "not collected" items here if needed
  ],
};

// ====================================================
// EXTENSION STORAGE REGISTRY
// Add new storage keys here when adding extension features
// ====================================================
export const EXTENSION_STORAGE = [
  {
    key: 'autoApply',
    purpose: 'Whether to auto-apply codes',
  },
  {
    key: 'showNotifications',
    purpose: 'Notification preferences',
  },
  {
    key: 'locale',
    purpose: 'Language preference',
  },
  {
    key: 'totalSavings',
    purpose: 'Your savings counter',
  },
  // Add new storage keys here:
  // { key: 'excludedSites', purpose: 'Sites where extension is disabled' },
];

// ====================================================
// AFFILIATE NETWORKS
// Add new networks here when signing up
// ====================================================
export const AFFILIATE_NETWORKS = [
  { name: 'AWIN', regions: ['EU', 'UK'] },
  { name: 'CJ Affiliate', regions: ['US', 'EU'] },
  { name: 'ShareASale', regions: ['US', 'EU'] },
  { name: 'Rakuten', regions: ['US', 'EU', 'APAC'] },
  { name: 'TradeDoubler', regions: ['EU'] },
  { name: 'Webgains', regions: ['EU', 'UK'] },
  { name: 'Amazon Associates', regions: ['Global'] },
  // Add new networks here:
  // { name: 'Avangate', regions: ['Global'] },
];

// ====================================================
// CONTACT INFORMATION
// Update if contact details change
// ====================================================
export const CONTACT = {
  legal: 'legal@thriftshop.me',
  privacy: 'privacy@thriftshop.me',
  support: 'hello@thriftshop.me',
  website: 'https://thriftshop.me',
  company: 'Qalam Software',
  country: 'France',
  jurisdiction: 'Paris, France',
};

// ====================================================
// TRANSPARENCY STATS
// Update periodically or fetch from API
// ====================================================
export const TRANSPARENCY_STATS = {
  totalCodes: 'Growing daily',
  activeUsers: '10,000+',
  averageSavings: '€23',
  successRate: '94%',
  nonAffiliatePercent: 62,
  countriesServed: 15,
};


