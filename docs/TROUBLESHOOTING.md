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

### 4. Web Build Errors

#### 4.1. `Module not found`

**Erreur:**
```
Module not found: Can't resolve '@thriftshop/...'
```

**Solution:**
- Vérifier que le nom du package dans `package.json` correspond
- Utiliser `@dealdrop/...` au lieu de `@thriftshop/...` si nécessaire

---

## ✅ Checklist Pré-Push

Avant chaque push, exécuter:

```bash
# Windows PowerShell
.\scripts\pre-push-check.ps1

# Linux/Mac
chmod +x scripts/pre-push-check.sh
./scripts/pre-push-check.sh
```

Ou manuellement:

1. ✅ `pnpm install --frozen-lockfile --dry-run` (pas d'erreur)
2. ✅ `cd packages/scraper && pnpm tsc --noEmit` (pas d'erreur)
3. ✅ `cd apps/extension && pnpm build` (build réussi)
4. ✅ `cd apps/web && pnpm build` (build réussi, optionnel)

---

## 🚨 Erreurs Critiques à Vérifier

### Avant chaque commit:

- [ ] `pnpm-lock.yaml` est à jour
- [ ] Pas d'erreurs TypeScript dans scraper
- [ ] Extension build sans erreur
- [ ] Pas de déclarations dupliquées
- [ ] Tous les imports sont corrects

### Avant chaque push:

- [ ] Tous les tests ci-dessus passent
- [ ] `git status` ne montre pas de fichiers critiques non commités
- [ ] Le script `pre-push-check` passe

---

## 📝 Notes

- **Toujours** mettre à jour `pnpm-lock.yaml` après avoir modifié un `package.json`
- **Toujours** vérifier les types TypeScript avant de push
- **Toujours** builder l'extension localement avant de push
- Le CI/CD coûte de l'argent - chaque échec = perte d'argent

---

## 🔗 Liens Utiles

- [TypeScript Error Messages](https://www.typescriptlang.org/docs/handbook/error-messages.html)
- [pnpm Lockfile](https://pnpm.io/cli/install#--frozen-lockfile)
- [Turborepo Docs](https://turbo.build/repo/docs)


