const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'apps', 'extension', 'src', 'services', 'autoFill.ts');
let content = fs.readFileSync(filePath, 'utf8');

// Find the showManualFillNotification function and fix it
// The vulnerable section is:
// document.body.appendChild(notification);
//
//   // Auto-dismiss after 30 seconds

const oldPattern = `document.body.appendChild(notification);

  // Auto-dismiss after 30 seconds
  setTimeout(() => {
    notification.style.animation = 'slideIn 0.3s ease-out reverse';
    setTimeout(() => notification.remove(), 300);
  }, 30000);
}

/**
 * Helper sleep function`;

const newCode = `document.body.appendChild(notification);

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

  // Auto-dismiss after 30 seconds
  setTimeout(() => {
    notification.style.animation = 'slideIn 0.3s ease-out reverse';
    setTimeout(() => notification.remove(), 300);
  }, 30000);
}

/**
 * Helper sleep function`;

if (content.includes(oldPattern)) {
  content = content.replace(oldPattern, newCode);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('XSS fix applied successfully');
} else {
  console.log('Pattern not found - checking if already fixed...');
  if (content.includes('thriftshop-code-value') && content.includes('codeValue.textContent = code')) {
    console.log('Already fixed!');
  } else {
    console.log('Manual fix needed. Current appendChild sections:');
    const matches = content.match(/appendChild\(notification\);[\s\S]{0,500}/g);
    console.log(matches);
  }
}























