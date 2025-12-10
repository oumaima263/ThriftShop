# 🧪 Guide de Test Local - Extension Chrome

Ce guide explique comment tester l'extension Chrome localement **avant** de la soumettre au Chrome Web Store, pour éviter les rejets dus à des fichiers manquants ou des erreurs de configuration.

---

## ⚠️ Pourquoi Tester Localement ?

Le Chrome Web Store rejette les extensions qui :
- ❌ Ne peuvent pas charger les fichiers CSS référencés dans le manifest
- ❌ Ont des fichiers manquants
- ❌ Ont des erreurs dans le manifest.json
- ❌ Ne fonctionnent pas correctement

**Tester localement permet de détecter ces problèmes avant la soumission !**

---

## 📋 Checklist de Test Local

### 1. Build l'Extension

```bash
cd apps/extension
pnpm build:prod
```

**Vérifier que le build réussit sans erreur.**

### 2. Vérifier les Fichiers dans `dist/`

**Méthode automatique (recommandée) :**
```bash
cd apps/extension
pnpm verify
```

Ce script vérifie automatiquement que tous les fichiers référencés dans le manifest existent dans `dist/`.

**Méthode manuelle :**

Vérifier que **TOUS** les fichiers suivants existent dans `apps/extension/dist/` :

- ✅ `manifest.json`
- ✅ `background.js`
- ✅ `content.js`
- ✅ `content.css` ⚠️ **CRITIQUE - souvent manquant !**
- ✅ `popup.html`
- ✅ `popup.js`
- ✅ `popup.css`
- ✅ `options.html`
- ✅ `icon-16.png`
- ✅ `icon-32.png`
- ✅ `icon-48.png`
- ✅ `icon-128.png`
- ✅ `_locales/` (dossier avec toutes les traductions)

**Commande pour vérifier :**
```bash
cd apps/extension/dist
ls -la
# Windows PowerShell:
Get-ChildItem
```

### 3. Vérifier le Manifest.json

Ouvrir `apps/extension/dist/manifest.json` et vérifier que :

- ✅ Tous les fichiers référencés existent
- ✅ Les chemins sont corrects (pas de chemins relatifs incorrects)
- ✅ `content_scripts.css` pointe vers `content.css` (et le fichier existe)
- ✅ `background.service_worker` pointe vers `background.js` (et le fichier existe)
- ✅ `action.default_popup` pointe vers `popup.html` (et le fichier existe)
- ✅ Tous les icônes référencés existent

**Exemple de vérification :**
```json
{
  "content_scripts": [
    {
      "css": ["content.css"],  // ← Vérifier que ce fichier existe !
      "js": ["content.js"]      // ← Vérifier que ce fichier existe !
    }
  ]
}
```

### 4. Charger l'Extension dans Chrome

1. **Ouvrir Chrome** et aller sur `chrome://extensions/`
2. **Activer le mode développeur** (toggle en haut à droite)
3. **Cliquer sur "Charger l'extension non empaquetée"** (ou "Load unpacked")
4. **Sélectionner le dossier `apps/extension/dist`**
5. **Vérifier qu'il n'y a pas d'erreurs** dans la page des extensions

**Erreurs courantes à surveiller :**
- ❌ "Could not load manifest"
- ❌ "Could not load CSS 'content.css'"
- ❌ "Could not load service worker 'background.js'"
- ❌ "Icon not found"

### 5. Tester l'Extension

#### Test 1 : Vérifier le Background Script

1. Ouvrir la console Chrome (F12)
2. Aller dans l'onglet "Console"
3. Vérifier qu'il n'y a **pas d'erreurs** au chargement de la page

#### Test 2 : Vérifier le Content Script

1. Aller sur n'importe quel site web (ex: `https://example.com`)
2. Ouvrir la console (F12)
3. Vérifier qu'il n'y a **pas d'erreurs** liées à `content.js` ou `content.css`
4. Vérifier que le CSS est bien appliqué (si l'extension injecte du contenu)

#### Test 3 : Tester le Popup

1. Cliquer sur l'icône de l'extension dans la barre d'outils Chrome
2. Vérifier que le popup s'ouvre correctement
3. Vérifier qu'il n'y a **pas d'erreurs** dans la console du popup
   - Clic droit sur le popup → "Inspecter" (ou "Inspect")
   - Vérifier la console pour les erreurs

#### Test 4 : Tester sur un Site de Shopping

1. Aller sur un site de shopping (ex: Amazon, eBay, etc.)
2. Vérifier que l'extension fonctionne comme prévu
3. Vérifier qu'il n'y a **pas d'erreurs** dans la console

### 6. Vérifier les Erreurs dans la Console

**Ouvrir la console Chrome (F12) et vérifier :**

- ❌ Aucune erreur rouge
- ❌ Aucun avertissement critique
- ✅ Les messages de log de l'extension apparaissent (si présents)

**Erreurs à surveiller :**
```
❌ Failed to load resource: content.css
❌ Could not load CSS 'content.css' for the script
❌ Could not load manifest
❌ Uncaught SyntaxError
❌ Uncaught ReferenceError
```

---

## 🔧 Résolution des Problèmes Courants

### Problème : `content.css` manquant

**Symptôme :**
```
Could not load CSS 'content.css' for the script
```

**Solution :**
1. Vérifier que `apps/extension/src/content/content.css` existe
2. Vérifier que `vite.config.ts` copie bien le fichier dans `dist/`
3. Rebuild : `cd apps/extension && pnpm build:prod`
4. Vérifier que `apps/extension/dist/content.css` existe après le build

### Problème : Fichiers manquants dans `dist/`

**Symptôme :**
```
Could not load manifest
Icon not found
```

**Solution :**
1. Vérifier que tous les fichiers sont copiés dans `dist/`
2. Vérifier le plugin `copyStaticFiles` dans `vite.config.ts`
3. Rebuild l'extension
4. Vérifier à nouveau les fichiers dans `dist/`

### Problème : Erreurs JavaScript

**Symptôme :**
```
Uncaught SyntaxError
Uncaught ReferenceError
```

**Solution :**
1. Vérifier les logs de build pour les erreurs TypeScript
2. Vérifier que tous les imports sont corrects
3. Rebuild l'extension
4. Tester à nouveau localement

---

## 📦 Créer le ZIP pour le Web Store

**⚠️ IMPORTANT : Ne créer le ZIP qu'après avoir testé localement !**

```bash
cd apps/extension/dist
# Windows PowerShell:
Compress-Archive -Path * -DestinationPath ../thriftshop-extension.zip

# Linux/Mac:
zip -r ../thriftshop-extension.zip .
```

**Vérifier le contenu du ZIP :**
- Extraire le ZIP dans un dossier temporaire
- Vérifier que tous les fichiers sont présents
- Vérifier que la structure est correcte

---

## ✅ Checklist Finale Avant Soumission

- [ ] Build réussi sans erreur (`pnpm build:prod`)
- [ ] Vérification automatique passée (`pnpm verify`)
- [ ] Tous les fichiers présents dans `dist/`
- [ ] `content.css` présent dans `dist/`
- [ ] Extension chargée dans Chrome sans erreur
- [ ] Popup fonctionne correctement
- [ ] Content script fonctionne (testé sur un site web)
- [ ] Background script fonctionne (pas d'erreurs dans la console)
- [ ] Aucune erreur dans la console Chrome
- [ ] ZIP créé et vérifié
- [ ] Manifest.json validé (pas d'erreurs de syntaxe)

---

## 🚀 Après les Tests Locaux

Une fois tous les tests locaux passés :

1. **Créer le ZIP** pour le Web Store
2. **Soumettre sur Chrome Web Store**
3. **Surveiller les emails** de Google pour les rejets éventuels

---

## 📚 Ressources

- [Chrome Extension Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)
- [Chrome Extension Testing](https://developer.chrome.com/docs/extensions/mv3/getstarted/development-basics/)
- [Troubleshooting Guide](./TROUBLESHOOTING.md)

---

**⚠️ RÈGLE D'OR : Ne jamais soumettre une extension au Web Store sans l'avoir testée localement d'abord !**

