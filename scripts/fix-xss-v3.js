const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'apps', 'extension', 'src', 'services', 'autoFill.ts');
let content = fs.readFileSync(filePath, 'utf8');

// Normalize line endings
content = content.replace(/\r\n/g, '\n');

// Find the section after appendChild in showManualFillNotification
// We look for the 30 seconds timeout (unique to manual notification)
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
  console.log('✅ XSS fix applied successfully');
} else {
  console.log('Pattern not found after normalization - trying broader match...');
  
  // Try to find and replace with regex
  const regex = /document\.body\.appendChild\(notification\);\s*\/\/ Auto-dismiss after 30 seconds\s*setTimeout\(\(\) => \{\s*notification\.style\.animation = 'slideIn 0\.3s ease-out reverse';\s*setTimeout\(\(\) => notification\.remove\(\), 300\);\s*\}, 30000\);\s*\}\s*\/\*\*\s*\* Helper sleep function/;
  
  if (regex.test(content)) {
    content = content.replace(regex, newCode);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('✅ XSS fix applied successfully (via regex)');
  } else {
    // If already contains safe code
    if (content.includes('codeValue.textContent = code')) {
      console.log('✅ Already fixed!');
    } else {
      console.log('❌ Could not fix automatically. Manual intervention needed.');
    }
  }
}























