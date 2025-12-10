import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync, readdirSync } from 'fs';

// Plugin to copy static files (manifest.json, icons, _locales)
const copyStaticFiles = () => ({
  name: 'copy-static-files',
  closeBundle() {
    const distDir = resolve(__dirname, 'dist');
    
    // Copy manifest.json
    copyFileSync(
      resolve(__dirname, 'manifest.json'),
      resolve(distDir, 'manifest.json')
    );
    
    // Copy icons from public folder
    const publicDir = resolve(__dirname, 'public');
    if (existsSync(publicDir)) {
      readdirSync(publicDir).forEach(file => {
        if (file.endsWith('.png')) {
          copyFileSync(
            resolve(publicDir, file),
            resolve(distDir, file)
          );
        }
      });
    }
    
    // Copy _locales folder
    const localesDir = resolve(__dirname, 'src/_locales');
    if (existsSync(localesDir)) {
      const destLocalesDir = resolve(distDir, '_locales');
      if (!existsSync(destLocalesDir)) {
        mkdirSync(destLocalesDir, { recursive: true });
      }
      readdirSync(localesDir).forEach(locale => {
        const localePath = resolve(localesDir, locale);
        const destLocalePath = resolve(destLocalesDir, locale);
        if (!existsSync(destLocalePath)) {
          mkdirSync(destLocalePath, { recursive: true });
        }
        readdirSync(localePath).forEach(file => {
          copyFileSync(
            resolve(localePath, file),
            resolve(destLocalePath, file)
          );
        });
      });
    }
    
    // Copy content.css
    const contentCssPath = resolve(__dirname, 'src/content/content.css');
    if (existsSync(contentCssPath)) {
      copyFileSync(
        contentCssPath,
        resolve(distDir, 'content.css')
      );
    }
    
    console.log('✅ Copied manifest.json, icons, _locales, and content.css to dist/');
  }
});

export default defineConfig({
  plugins: [react(), copyStaticFiles()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'popup.html'),
        options: resolve(__dirname, 'options.html'),
        background: resolve(__dirname, 'src/background/index.ts'),
        content: resolve(__dirname, 'src/content/index.ts'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
  },
});



