import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync, readFileSync } from 'fs';
import { readdirSync } from 'fs';
import { join } from 'path';

// Plugin to copy static files to dist
function copyStaticFiles() {
  const copyFiles = () => {
      const distDir = resolve(__dirname, 'dist');
      const srcDir = resolve(__dirname, 'src');
      const publicDir = resolve(__dirname, 'public');
      const rootDir = __dirname;

      // Ensure dist directory exists
      if (!existsSync(distDir)) {
        mkdirSync(distDir, { recursive: true });
      }

      // Copy manifest.json
      const manifestSrc = join(rootDir, 'manifest.json');
      const manifestDest = join(distDir, 'manifest.json');
      if (existsSync(manifestSrc)) {
        copyFileSync(manifestSrc, manifestDest);
        console.log('✓ Copied manifest.json');
      } else {
        console.error('❌ manifest.json not found at:', manifestSrc);
      }

      // Copy HTML files
      const htmlFiles = ['popup.html', 'options.html'];
      htmlFiles.forEach(file => {
        const src = join(rootDir, file);
        const dest = join(distDir, file);
        if (existsSync(src)) {
          copyFileSync(src, dest);
          console.log(`✓ Copied ${file}`);
        } else {
          console.warn(`⚠️  ${file} not found at:`, src);
        }
      });

      // Copy content.css from src/content to dist (CRITICAL!)
      const contentCssSrc = join(srcDir, 'content', 'content.css');
      const contentCssDest = join(distDir, 'content.css');
      if (existsSync(contentCssSrc)) {
        copyFileSync(contentCssSrc, contentCssDest);
        console.log('✓ Copied content.css');
        
        // Verify it was copied correctly
        if (existsSync(contentCssDest)) {
          const content = readFileSync(contentCssDest, 'utf-8');
          if (content.trim().length === 0) {
            console.error('❌ content.css is empty after copy!');
          } else {
            console.log(`✓ Verified content.css (${content.length} bytes)`);
          }
        } else {
          console.error('❌ content.css was not copied successfully!');
        }
      } else {
        console.error('❌ content.css source not found at:', contentCssSrc);
      }

      // Copy icons from public to dist
      const iconFiles = ['icon-16.png', 'icon-32.png', 'icon-48.png', 'icon-128.png'];
      iconFiles.forEach(file => {
        const src = join(publicDir, file);
        const dest = join(distDir, file);
        if (existsSync(src)) {
          copyFileSync(src, dest);
          console.log(`✓ Copied ${file}`);
        }
      });

      // Copy _locales directory recursively
      const localesSrc = join(srcDir, '_locales');
      const localesDest = join(distDir, '_locales');
      if (existsSync(localesSrc)) {
        copyRecursiveSync(localesSrc, localesDest);
        console.log('✓ Copied _locales');
      }
    };

    return {
      name: 'copy-static-files',
      // Execute in both hooks for maximum safety
      writeBundle() {
        copyFiles();
      },
      buildEnd() {
        copyFiles();
      },
    };
  }

// Recursive copy function
function copyRecursiveSync(src: string, dest: string) {
  if (!existsSync(dest)) {
    mkdirSync(dest, { recursive: true });
  }

  const entries = readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);

    if (entry.isDirectory()) {
      copyRecursiveSync(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

export default defineConfig(({ mode }) => {
  const isFirefox = mode === 'firefox';

  return {
    plugins: [react(), copyStaticFiles()],
    
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      rollupOptions: {
        input: {
          popup: resolve(__dirname, 'popup.html'),
          background: resolve(__dirname, 'src/background/index.ts'),
          content: resolve(__dirname, 'src/content/index.ts'),
        },
        output: {
          entryFileNames: (chunkInfo) => {
            // Keep background.js and content.js as flat files
            if (chunkInfo.name === 'background' || chunkInfo.name === 'content') {
              return '[name].js';
            }
            return 'assets/[name]-[hash].js';
          },
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            // Keep CSS files in root for popup
            if (assetInfo.name === 'popup.css') {
              return 'popup.css';
            }
            return 'assets/[name]-[hash].[ext]';
          },
        },
      },
      // Ensure content.css is not processed as a module
      assetsInclude: ['**/*.css'],
    },

    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },

    // Optimize for extension build
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode === 'production' ? 'production' : 'development'),
    },
  };
});
