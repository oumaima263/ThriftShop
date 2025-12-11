# 🔧 Troubleshooting Guide - CI/CD Errors

Ce document liste toutes les erreurs courantes et leurs solutions pour éviter les échecs de CI/CD.

## ❌ Erreurs Fréquentes

### 1. `ERR_PNPM_OUTDATED_LOCKFILE` ⚠️ **PROBLÈME RÉCURRENT**

**Erreur:**
```
ERR_PNPM_OUTDATED_LOCKFILE  Cannot install with "frozen-lockfile" because pnpm-lock.yaml is not up to date with apps/mobile/package.json
```

**⚠️ CRITIQUE**: Cette erreur se produit **SYSTÉMATIQUEMENT** si le `pnpm-lock.yaml` n'est pas à jour avant le push. Elle coûte de l'argent en échecs CI/CD.

**Cause:**
- Modification d'un `package.json` (ajout/suppression/modification de dépendances)
- Le `pnpm-lock.yaml` n'a pas été mis à jour avec `pnpm install`
- Push effectué sans vérification

**Solution IMMÉDIATE:**
```bash
# 1. Mettre à jour le lockfile
pnpm install

# 2. Vérifier que ça fonctionne
pnpm install --frozen-lockfile

# 3. Si pas d'erreur, commiter le lockfile
git add pnpm-lock.yaml
git commit -m "fix: update pnpm-lock.yaml"
git push
```

**Vérification PRÉ-PUSH (OBLIGATOIRE):**
```powershell
# Utiliser le script de vérification
.\scripts\pre-push-check.ps1

# Ou vérifier manuellement
pnpm install --frozen-lockfile
# Si erreur → NE PAS PUSHER, exécuter pnpm install d'abord
```

**⚠️ RÈGLE D'OR**: 
- **TOUJOURS** exécuter `.\scripts\pre-push-check.ps1` avant chaque push
- **JAMAIS** push si le script échoue
- **TOUJOURS** commiter `pnpm-lock.yaml` après `pnpm install`

---

### 2. TypeScript Errors in Scraper

#### 2.1. `Module has no exported member 'normalizeCode'`

**Erreur:**
```
Module '"../utils/codeExtractor"' has no exported member 'normalizeCode'
```

**Solution:**
- Vérifier que `normalizeCode` est exporté dans `packages/scraper/src/utils/codeExtractor.ts`
- Si absent, l'ajouter ou retirer l'import

#### 2.2. `Expected 1 arguments, but got 2`

**Erreur:**
```
Expected 1 arguments, but got 2
```

**Solution:**
- `extractCodes()` prend seulement 1 paramètre (text: string)
- Retirer le 2ème paramètre (patterns) des appels

#### 2.3. `Cannot find namespace 'puppeteer'`

**Erreur:**
```
Cannot find namespace 'puppeteer'
```

**Solution:**
- Ajouter `"types": ["node", "puppeteer"]` dans `packages/scraper/tsconfig.json`
- Utiliser `import type { Browser } from 'puppeteer'` au lieu de `puppeteer.Browser`

#### 2.4. `Property 'config' does not exist on type 'ScrapingConfig'`

**Erreur:**
```
Property 'config' does not exist on type 'ScrapingConfig'
```

**Solution:**
- `ScrapingConfig` n'a pas de propriété `config`
- Utiliser `config.selectors` et `config.patterns` (Json) à la place
- Caster si nécessaire: `const selectors = (config.selectors as any) || {}`

#### 2.5. `Property 'target' does not exist on type 'ScrapingConfig'`

**Erreur:**
```
Property 'target' does not exist on type 'ScrapingConfig'
```

**Solution:**
- `ScrapingConfig` n'a pas de propriété `target`
- Utiliser `config.url` à la place

#### 2.6. `Cannot find name 'document'`

**Erreur:**
```
Cannot find name 'document'. Do you need to change your target library?
```

**Solution:**
- Ajouter `"lib": ["ES2022", "DOM"]` dans `packages/scraper/tsconfig.json`

#### 2.7. `'data' is of type 'unknown'`

**Erreur:**
```
'data' is of type 'unknown'
```

**Solution:**
- Typer explicitement: `const data = response.data as ExpectedType`
- Ou utiliser type guards: `if (typeof data === 'object' && data !== null) { ... }`

---

### 3. Extension Build Errors

#### 3.1. `The symbol "affiliateLinks" has already been declared`

**Erreur:**
```
The symbol "affiliateLinks" has already been declared
```

**Solution:**
- Supprimer la déclaration dupliquée dans `apps/extension/src/popup/Popup.tsx`
- Vérifier qu'il n'y a qu'une seule déclaration `useState` pour `affiliateLinks`

#### 3.2. `Could not load CSS 'content.css' for the script. Could not load manifest.`

**Erreur (Chrome Web Store):**
```
Could not load CSS 'content.css' for the script. Could not load manifest.
```

**Solution:**
- Vérifier que `content.css` est bien copié dans le dossier `dist` après le build
- Le fichier doit être présent à `apps/extension/dist/content.css`
- Vérifier que `vite.config.ts` copie bien le fichier CSS dans le plugin `copyStaticFiles`
- **Tester localement avant de soumettre** :
  1. Builder l'extension : `cd apps/extension && pnpm build:prod`
  2. Vérifier que `dist/content.css` existe
  3. Charger l'extension dans Chrome (chrome://extensions → Mode développeur → Charger l'extension non empaquetée → sélectionner le dossier `dist`)
  4. Tester sur une page web pour vérifier que l'extension fonctionne
  5. Vérifier la console Chrome (F12) pour les erreurs

#### 3.3. `expo-build-properties` version incorrecte

**Erreur:**
```
The lock file references expo-build-properties version 0.10.0, but this version does not exist
```

**Solution:**
- Vérifier la version dans `apps/mobile/package.json`
- Pour Expo SDK 50, utiliser `~0.11.1` (version recommandée)
- Mettre à jour : `cd apps/mobile && pnpm update expo-build-properties@~0.11.1`
- Puis : `pnpm install` à la racine pour mettre à jour le lockfile

---

### 4. API Build Errors

#### 4.1. `Module '"@dealdrop/database"' declares 'PrismaClient' locally, but it is not exported`

**Erreur:**
```
Module '"@dealdrop/database"' declares 'PrismaClient' locally, but it is not exported
```

**Solution:**
- Utiliser `import { prisma } from '@dealdrop/database'` au lieu de `import { PrismaClient } from '@dealdrop/database'`
- Ou utiliser directement `import { PrismaClient } from '@prisma/client'` si nécessaire
- Vérifier que `packages/database/src/index.ts` exporte bien `PrismaClient`

#### 4.2. `'data' is of type 'unknown'` dans les tests

**Erreur:**
```
'data' is of type 'unknown'
```

**Solution:**
- Typer explicitement: `const data = await response.json() as { success: boolean; ... }`
- Ajouter des types pour toutes les propriétés attendues

#### 4.3. `Parameter 'x' implicitly has an 'any' type`

**Erreur:**
```
Parameter 'm' implicitly has an 'any' type
```

**Solution:**
- Ajouter des types explicites pour tous les paramètres de `map`, `filter`, etc.
- Exemple: `.map((m: { domain: string; _count: { id: number } }) => ...)`

#### 4.4. `The inferred type of 'router' cannot be named`

**Erreur:**
```
The inferred type of 'router' cannot be named without a reference to...
```

**Solution:**
- Ajouter une annotation explicite: `const router: Router = Router()`

### 5. Web Build Errors

#### 5.1. `Module not found`

**Erreur:**
```
Module not found: Can't resolve '@thriftshop/...'
```

**Solution:**
- Vérifier que le nom du package dans `package.json` correspond
- Utiliser `@dealdrop/...` au lieu de `@thriftshop/...` si nécessaire

---

### 6. GitHub Workflows Errors

#### 6.1. `Unrecognized named-value: 'env'` dans les conditions `if`

**Erreur:**
```
Invalid workflow file
(Line: 31, Col: 9): Unrecognized named-value: 'env'. Located at position 1 within expression: env.PAUSE_MOBILE_AND_EXTENSION
```

**Solution:**
- Les variables `env` définies au niveau du workflow ne sont **PAS** accessibles dans les conditions `if` des jobs
- Supprimer la référence à `env.VARIABLE` dans les conditions `if` des jobs
- Utiliser directement les variables d'événement GitHub (`github.event.*`) ou des variables de workflow (`vars.*`)
- Exemple incorrect : `if: ${{ env.PAUSE != 'true' && ... }}`
- Exemple correct : `if: ${{ github.event_name == 'push' }}`

---

### 7. Jest Cache Errors

#### 7.1. `ENOENT: no such file or directory` pour le cache Jest

**Erreur:**
```
Error: ENOENT: no such file or directory, open 'C:\Users\...\AppData\Local\Temp\jest\haste-map-...'
```

**Solution:**
- Configurer Jest pour utiliser un cache local dans le projet
- Ajouter dans `apps/mobile/jest.config.js` :
  ```javascript
  cacheDirectory: '<rootDir>/.jest-cache',
  haste: {
    enableSymlinks: false,
  },
  ```
- Créer le dossier `.jest-cache/` dans `apps/mobile/`
- Ajouter `.jest-cache/` au `.gitignore`

---

### 8. Test Errors

#### 8.1. `Cannot find module '@dealdrop/database/dist/index.js'` dans les tests

**Erreur:**
```
Error: Cannot find module '/path/to/packages/scraper/node_modules/@dealdrop/database/dist/index.js'
```

**Solution:**
- Les tests s'exécutent avant que les dépendances ne soient buildées
- **Dans turbo.json** : Ajouter `dependsOn: ["^build"]` à la tâche `test` (déjà fait)
- **Dans le workflow CI** : Ajouter une étape pour builder les dépendances avant les tests :
  ```yaml
  - name: Build dependencies (required for tests)
    run: pnpm turbo run build --filter @dealdrop/shared --filter @dealdrop/database
  ```
- Cela garantit que tous les packages dépendants sont buildés avant les tests

#### 8.2. `Jest encountered an unexpected token` - Flow syntax dans React Native

**Erreur:**
```
Jest encountered an unexpected token

/home/runner/work/DealDrop/DealDrop/node_modules/.pnpm/@react-native+js-polyfills@0.73.1/node_modules/@react-native/js-polyfills/error-guard.js:14
type ErrorHandler = (error: mixed, isFatal: boolean) => void;
     ^^^^^^^^^^^^

SyntaxError: Unexpected identifier 'ErrorHandler'
```

**Cause:**
- Jest ne peut pas parser les fichiers Flow (syntaxe de types pour JavaScript) utilisés par React Native
- Par défaut, Jest ignore `node_modules` et ne transforme pas ces fichiers
- Les packages React Native utilisent Flow au lieu de TypeScript

**Solution:**
- Configurer `transformIgnorePatterns` dans `apps/mobile/jest.config.js` pour transformer les packages React Native
- Utiliser `jest-expo` comme preset (déjà dans devDependencies)
- Configuration requise :
  ```javascript
  module.exports = {
    preset: 'jest-expo',
    transformIgnorePatterns: [
      'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|@react-native/js-polyfills|@react-native/assets-registry)/)',
    ],
    // ... autres configs
  };
  ```
- Cette configuration force Jest à transformer les packages React Native qui utilisent Flow

---

## ✅ Checklist Pré-Push

**⚠️ CRITICAL: Toujours exécuter le script avant chaque push !**

```powershell
# Windows PowerShell
.\scripts\pre-push-check.ps1

# Linux/Mac
chmod +x scripts/pre-push-check.sh
./scripts/pre-push-check.sh
```

Le script vérifie automatiquement:
1. ✅ **`pnpm-lock.yaml` est à jour** ⚠️ **CRITIQUE - Évite ERR_PNPM_OUTDATED_LOCKFILE**
2. ✅ TypeScript du scraper compile
3. ✅ TypeScript de l'API compile
4. ✅ Linting passe
5. ✅ **TOUS les builds critiques** (shared, database, api, scraper, extension)
6. ✅ Vérification finale avec turbo

**⚠️ Si le script échoue à l'étape 1 (pnpm-lock.yaml):**
```powershell
# 1. Mettre à jour le lockfile
pnpm install

# 2. Re-vérifier
.\scripts\pre-push-check.ps1

# 3. Si OK, commiter le lockfile
git add pnpm-lock.yaml
git commit -m "fix: update pnpm-lock.yaml"
```

**Vérification manuelle (si le script n'est pas disponible):**

1. ✅ `pnpm install --frozen-lockfile --dry-run` (pas d'erreur)
2. ✅ `cd packages/scraper && pnpm tsc --noEmit` (pas d'erreur)
3. ✅ `cd packages/api && pnpm tsc --noEmit` (pas d'erreur)
4. ✅ `pnpm lint` (pas d'erreur)
5. ✅ `pnpm turbo run build --filter @dealdrop/api --filter @dealdrop/scraper --filter @dealdrop/extension` (tous les builds passent)

---

## 🚨 Erreurs Critiques à Vérifier

### Avant chaque commit:

- [ ] `pnpm-lock.yaml` est à jour
- [ ] Pas d'erreurs TypeScript dans scraper
- [ ] Pas d'erreurs TypeScript dans API
- [ ] Pas de déclarations dupliquées
- [ ] Tous les imports sont corrects

### Avant chaque push (OBLIGATOIRE):

- [ ] **Le script `pre-push-check.ps1` passe complètement** ⚠️
- [ ] Tous les builds critiques passent (shared, database, api, scraper, extension)
- [ ] Linting passe sans erreur
- [ ] `git status` ne montre pas de fichiers critiques non commités
- [ ] **Ne jamais push si le script échoue - ça coûte de l'argent !** 💰

---

## 📝 Notes

- **Toujours** exécuter `.\scripts\pre-push-check.ps1` avant chaque push
- **Toujours** mettre à jour `pnpm-lock.yaml` après avoir modifié un `package.json`
- **Toujours** vérifier les types TypeScript (scraper ET API) avant de push
- **Toujours** builder tous les packages critiques localement avant de push
- **Le CI/CD coûte de l'argent - chaque échec = perte d'argent** 💰
- **Ne jamais push si le script pre-push échoue** ⚠️

---

## 🔗 Liens Utiles

- [TypeScript Error Messages](https://www.typescriptlang.org/docs/handbook/error-messages.html)
- [pnpm Lockfile](https://pnpm.io/cli/install#--frozen-lockfile)
- [Turborepo Docs](https://turbo.build/repo/docs)


