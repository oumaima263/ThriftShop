# 🔧 Troubleshooting Guide - CI/CD Errors

Ce document liste toutes les erreurs courantes et leurs solutions pour éviter les échecs de CI/CD.

## ❌ Erreurs Fréquentes

### 1. `ERR_PNPM_OUTDATED_LOCKFILE`

**Erreur:**
```
Cannot install with "frozen-lockfile" because pnpm-lock.yaml is not up to date
```

**Solution:**
```bash
pnpm install
git add pnpm-lock.yaml
git commit -m "fix: update pnpm-lock.yaml"
git push
```

**Vérification pré-push:**
```bash
pnpm install --frozen-lockfile --dry-run
```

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

## ✅ Checklist Pré-Push

**⚠️ CRITICAL: Toujours exécuter le script avant chaque push !**

```bash
# Windows PowerShell
.\scripts\pre-push-check.ps1

# Linux/Mac
chmod +x scripts/pre-push-check.sh
./scripts/pre-push-check.sh
```

Le script vérifie automatiquement:
1. ✅ `pnpm-lock.yaml` est à jour
2. ✅ TypeScript du scraper compile
3. ✅ TypeScript de l'API compile
4. ✅ Linting passe
5. ✅ **TOUS les builds critiques** (shared, database, api, scraper, extension)
6. ✅ Vérification finale avec turbo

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


