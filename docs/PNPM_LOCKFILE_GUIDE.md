# 🔒 Guide: Éviter les Erreurs pnpm-lock.yaml

## ⚠️ Problème Récurrent

L'erreur `ERR_PNPM_OUTDATED_LOCKFILE` se produit **systématiquement** si le `pnpm-lock.yaml` n'est pas synchronisé avec les `package.json` avant un push.

**Coût**: Chaque échec CI/CD coûte de l'argent et du temps.

---

## 🎯 Règle d'Or

**⚠️ TOUJOURS exécuter `.\scripts\pre-push-check.ps1` avant chaque push !**

Ce script vérifie automatiquement que le lockfile est à jour et bloque le push si ce n'est pas le cas.

---

## 📋 Quand Mettre à Jour le Lockfile

Le `pnpm-lock.yaml` doit être mis à jour **à chaque fois** que vous :

1. ✅ Ajoutez une dépendance : `pnpm add <package>`
2. ✅ Supprimez une dépendance : `pnpm remove <package>`
3. ✅ Modifiez une version dans un `package.json`
4. ✅ Modifiez l'ordre des dépendances dans un `package.json`
5. ✅ Ajoutez/modifiez un workspace

**⚠️ IMPORTANT**: Après chaque modification, **TOUJOURS** :
```powershell
pnpm install
git add pnpm-lock.yaml
git commit -m "chore: update dependencies"
```

---

## ✅ Workflow Correct

### Avant de Commencer à Coder

```powershell
# 1. Pull les dernières modifications
git pull

# 2. Installer les dépendances (met à jour le lockfile si nécessaire)
pnpm install
```

### Pendant le Développement

```powershell
# Si vous modifiez un package.json (ajout/suppression de dépendance)
pnpm install
git add pnpm-lock.yaml
git commit -m "chore: update dependencies"
```

### Avant Chaque Push

```powershell
# 1. Vérifier que tout est OK
.\scripts\pre-push-check.ps1

# 2. Si le script échoue :
#    - Lire l'erreur
#    - Corriger le problème
#    - Re-exécuter le script
#    - NE PAS PUSHER tant que le script ne passe pas !

# 3. Si le script passe :
git push
```

---

## 🔧 Solution Rapide en Cas d'Erreur

Si vous avez déjà pushé et que le CI/CD échoue :

```powershell
# 1. Mettre à jour le lockfile
pnpm install

# 2. Vérifier que ça fonctionne
pnpm install --frozen-lockfile
# Si pas d'erreur → OK

# 3. Commiter et push le lockfile
git add pnpm-lock.yaml
git commit -m "fix: update pnpm-lock.yaml"
git push
```

---

## 🚨 Erreur Type: `ERR_PNPM_OUTDATED_LOCKFILE`

**Message d'erreur:**
```
ERR_PNPM_OUTDATED_LOCKFILE  Cannot install with "frozen-lockfile" because pnpm-lock.yaml is not up to date with apps/mobile/package.json
```

**Signification:**
- Le `pnpm-lock.yaml` ne correspond pas aux `package.json` actuels
- Quelqu'un a modifié un `package.json` sans mettre à jour le lockfile
- Ou vous avez modifié un `package.json` localement sans faire `pnpm install`

**Solution:**
```powershell
# 1. Mettre à jour le lockfile
pnpm install

# 2. Vérifier
pnpm install --frozen-lockfile
# Si erreur → répéter l'étape 1

# 3. Commiter
git add pnpm-lock.yaml
git commit -m "fix: update pnpm-lock.yaml"
git push
```

---

## 📝 Checklist Pré-Push

Avant chaque push, vérifier :

- [ ] J'ai exécuté `.\scripts\pre-push-check.ps1`
- [ ] Le script a passé **TOUTES** les étapes (surtout l'étape 1: pnpm-lock.yaml)
- [ ] Si j'ai modifié un `package.json`, j'ai fait `pnpm install` et commité le lockfile
- [ ] Le message "✅ pnpm-lock.yaml is up to date" apparaît dans le script

**⚠️ Si une case n'est pas cochée → NE PAS PUSHER !**

---

## 🛠️ Scripts Disponibles

### Script de Vérification Pré-Push
```powershell
.\scripts\pre-push-check.ps1
```
Vérifie :
1. ✅ pnpm-lock.yaml à jour
2. ✅ TypeScript (scraper, api)
3. ✅ Linting
4. ✅ Builds critiques
5. ✅ Turbo build

### Script de Vérification Complète
```powershell
.\scripts\verify-all.ps1
```
Vérifie tout (extension, web, android, packages, etc.)

---

## 💡 Astuces

1. **Git Hook** (optionnel): Vous pouvez configurer un git hook pour exécuter automatiquement le script avant chaque push :
   ```powershell
   # Créer .git/hooks/pre-push
   #!/bin/sh
   .\scripts\pre-push-check.ps1
   ```

2. **Alias Git** (optionnel): Créer un alias pour push avec vérification :
   ```powershell
   git config alias.safepush '!.\scripts\pre-push-check.ps1 && git push'
   # Utilisation: git safepush
   ```

3. **IDE Integration**: Configurer votre IDE pour exécuter `pnpm install` automatiquement après modification d'un `package.json`

---

## 📚 Ressources

- [Documentation pnpm - Lockfile](https://pnpm.io/cli/install#--frozen-lockfile)
- [Troubleshooting Guide](./TROUBLESHOOTING.md)
- [Pre-push Check Script](../scripts/pre-push-check.ps1)

---

**Rappel**: Chaque échec CI/CD coûte de l'argent. Vérifier avant de push = économiser de l'argent ! 💰

