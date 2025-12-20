const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'apps', 'extension', 'src', 'services', 'autoFill.ts');
let content = fs.readFileSync(filePath, 'utf8');

// Fix 1: In showAutoFillNotification - escape the code display
content = content.replace(
  /<span class="code">\$\{code\}<\/span> appliqué/g,
  '<span class="code">${escapeHtml(code)}</span> appliqué'
);

// Fix 2: In showManualFillNotification - use safe DOM approach instead of innerHTML
// Replace the vulnerable span
content = content.replace(
  /<span class="code">\$\{code\}<\/span>\s*<\/div>\s*<div class="code-box">/g,
  '</div>\n    <div class="code-box">'
);

// Fix the code-box content to use safe IDs
content = content.replace(
  /<div class="code-box">\s*<span class="code">\$\{code\}<\/span>\s*<button class="copy-btn" onclick="navigator\.clipboard\.writeText\('\$\{code\}'\); this\.textContent='Copié!';?">/g,
  `<div class="code-box">
      <span class="code" id="thriftshop-code-value"></span>
      <button class="copy-btn" id="thriftshop-copy-btn">`
);

// Fix 3: Add safe initialization after appendChild in showManualFillNotification
const oldAppendSection = `document.body.appendChild(notification);

  // Auto-dismiss after 30 seconds`;

const newAppendSection = `document.body.appendChild(notification);

  // Safely set the code text content (prevents XSS)
  const codeValue = document.getElementById('thriftshop-code-value');
  if (codeValue) {
    codeValue.textContent = code;
  }

  // Safely set up copy button
  const copyBtn = document.getElementById('thriftshop-copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(code);
      copyBtn.textContent = 'Copié!';
    });
  }

  // Auto-dismiss after 30 seconds`;

content = content.replace(oldAppendSection, newAppendSection);

fs.writeFileSync(filePath, content, 'utf8');
console.log('XSS vulnerabilities fixed in autoFill.ts');























