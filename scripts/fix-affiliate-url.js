const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'apps', 'web', 'src', 'app', 'go', '[merchant]', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Find the section that generates affiliate URL and add validation
const oldCode = `// Now wrap in affiliate link
      const network = AFFILIATE_NETWORKS[merchantConfig.network];
      if (network && network.publisherId) {
        const affiliateUrl = network.format
          .replace('{merchant_id}', merchantConfig.merchantId)
          .replace('{publisher_id}', network.publisherId)
          .replace('{url}', encodeURIComponent(targetUrl));
        setRedirectUrl(affiliateUrl);
      } else {
        // No affiliate configured, direct link
        setRedirectUrl(targetUrl);
      }`;

const newCode = `// Now wrap in affiliate link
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
      }`;

if (content.includes(oldCode)) {
  content = content.replace(oldCode, newCode);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('✅ Bug 4 fixed: Added merchantId validation for affiliate URLs');
} else {
  console.log('Pattern not found - checking if already fixed...');
  if (content.includes('hasValidAffiliateConfig')) {
    console.log('✅ Already fixed!');
  } else {
    console.log('❌ Manual fix needed');
  }
}























