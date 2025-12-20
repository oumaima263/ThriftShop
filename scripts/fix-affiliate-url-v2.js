const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'apps', 'web', 'src', 'app', 'go', '[merchant]', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Use regex to be more flexible with whitespace
const pattern = /\/\/ Now wrap in affiliate link\s+const network = AFFILIATE_NETWORKS\[merchantConfig\.network\];\s+if \(network && network\.publisherId\) \{\s+const affiliateUrl = network\.format\s+\.replace\('\{merchant_id\}', merchantConfig\.merchantId\)\s+\.replace\('\{publisher_id\}', network\.publisherId\)\s+\.replace\('\{url\}', encodeURIComponent\(targetUrl\)\);\s+setRedirectUrl\(affiliateUrl\);\s+\} else \{\s+\/\/ No affiliate configured, direct link\s+setRedirectUrl\(targetUrl\);\s+\}/;

const replacement = `// Now wrap in affiliate link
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

if (pattern.test(content)) {
  content = content.replace(pattern, replacement);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('✅ Bug 4 fixed: Added merchantId validation for affiliate URLs');
} else {
  console.log('Pattern not found - trying line by line fix...');
  
  // Try simple string replacement
  const lines = content.split('\n');
  let modified = false;
  
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('if (network && network.publisherId) {')) {
      // Replace this condition with a more complete check
      lines[i] = lines[i].replace(
        'if (network && network.publisherId) {',
        '// Only use affiliate if both publisherId AND merchantId exist\n      if (network && network.publisherId && merchantConfig.merchantId) {'
      );
      modified = true;
      break;
    }
  }
  
  if (modified) {
    content = lines.join('\n');
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('✅ Bug 4 fixed (line-by-line): Added merchantId check');
  } else {
    console.log('❌ Could not fix automatically');
  }
}























