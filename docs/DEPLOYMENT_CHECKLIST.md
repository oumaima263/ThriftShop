# ✅ Checklist de Déploiement - ThriftShop

## 📋 État Actuel

### ✅ Base de Données
- [x] Base de données configurée (Supabase)
- [x] Schéma Prisma appliqué
- [x] Seed principal exécuté (catégories, réseaux, merchants)
- [x] Seed scraping exécuté (190 merchants, 262 configs)
- [x] Admin user créé (contact@qalamsoftware.com)
- [x] 0% d'erreur sur le scraper

### ✅ Réseaux d'Affiliation
- [x] AWIN : Publisher ID `2687410` configuré
- [x] Amazon Associates : Tags configurés par locale (FR: `1475147513505-21`, ES: `1475147513585-21`, IT: `147514751350b-21`, DE: `147514751350d-21`, UK: `147514751350f-21`)
- [x] TradeDoubler : Publisher ID `2457457` configuré (à vérifier)
- [ ] CJ Affiliate : En attente

### ✅ Scraper
- [x] 262 configurations actives
- [x] 190 merchants configurés
- [x] 0% d'erreur
- [x] Scraper fonctionne correctement

### ✅ Mobile App (Android)
- [x] EAS configuré
- [x] `eas.json` configuré avec profile `production`
- [x] `app.json` configuré (bundle ID: `me.thriftshop.app`)
- [x] Workflow GitHub Actions activé
- [x] Approuvé sur Google Play Console ✅

### ⚠️ Secrets GitHub Requis
Vérifie que ces secrets sont configurés dans GitHub :

#### Obligatoires :
- [ ] `EXPO_TOKEN` - Token EAS (déjà configuré : `C3917NQ8sRWxWKuTVfoVtO8wk6eLmakL859EqeCo`)
- [ ] `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` - Service account pour publication automatique
  - 📖 **Guide complet** : Voir `docs/GOOGLE_PLAY_SERVICE_ACCOUNT.md`
  - 🔗 **Résumé rapide** :
    1. Google Cloud Console → Créer Service Account
    2. Activer "Google Play Android Developer API"
    3. Télécharger la clé JSON
    4. Lier dans Play Console → API access
    5. Accorder les permissions
    6. Ajouter le JSON complet dans GitHub Secrets

#### Optionnels (pour les URLs dans le web) :
- [ ] `NEXT_PUBLIC_CHROME_WEBSTORE_URL` - 📖 Guide : `docs/STORE_URLS_GUIDE.md`
- [ ] `NEXT_PUBLIC_FIREFOX_ADDON_URL` - 📖 Guide : `docs/STORE_URLS_GUIDE.md`
- [ ] `NEXT_PUBLIC_EDGE_ADDON_URL` - 📖 Guide : `docs/STORE_URLS_GUIDE.md`
- [ ] `NEXT_PUBLIC_SAFARI_EXTENSION_URL` - 📖 Guide : `docs/STORE_URLS_GUIDE.md`
- [ ] `NEXT_PUBLIC_IOS_APP_URL` - 📖 Guide : `docs/STORE_URLS_GUIDE.md`
- [ ] `NEXT_PUBLIC_ANDROID_APP_URL` - 📖 Guide : `docs/STORE_URLS_GUIDE.md`
  
  **Note** : Ces URLs ne sont disponibles qu'**après la première publication** de chaque app/extension. Voir le guide complet pour savoir où les trouver dans chaque store.

### ✅ CI/CD
- [x] Workflow mobile activé (`PAUSE_MOBILE_AND_EXTENSION: false`)
- [x] Workflow deploy configuré
- [x] Build Android configuré (profile `production` → `.aab`)

### ⚠️ Configuration iOS (si nécessaire)
- [ ] Compte Apple Developer ($99/an)
- [ ] `appleId` configuré dans `eas.json`
- [ ] `ascAppId` configuré dans `eas.json`
- [ ] Certificats iOS générés

---

## 🚀 Étapes pour Déployer

### 1. Vérifier les Secrets GitHub
```bash
# Va sur https://github.com/[ton-repo]/settings/secrets/actions
# Vérifie que EXPO_TOKEN et GOOGLE_PLAY_SERVICE_ACCOUNT_JSON sont configurés
```

### 2. Build Production Android
```bash
cd apps/mobile
eas build --platform android --profile production
```

### 3. Soumettre au Play Store
**Option A - Automatique (via EAS)** :
```bash
eas submit --platform android --profile production
```

**Option B - Manuel** :
1. Télécharge le `.aab` depuis EAS
2. Va sur [Google Play Console](https://play.google.com/console)
3. Upload dans "Production" → "Créer une version"
4. Publie

### 4. Vérifier la Publication
- [ ] App visible sur Google Play Store
- [ ] Téléchargement fonctionne
- [ ] Codes promo s'affichent correctement
- [ ] Liens d'affiliation fonctionnent

---

## 📊 Métriques à Surveiller Après Déploiement

### Scraper
- Erreurs récentes : `cd packages/database && pnpm db:check:errors`
- Doublons : `cd packages/database && pnpm db:check:duplicates`
- Stats générales : `cd packages/database && pnpm db:check`

### App Mobile
- Crashes dans Google Play Console
- Reviews utilisateurs
- Taux d'installation
- Analytics (si configuré)

---

## 🔧 Commandes Utiles

```bash
# Vérifier l'état de la base de données
cd packages/database
pnpm db:check

# Vérifier les erreurs du scraper
pnpm db:check:errors

# Vérifier les doublons
pnpm db:check:duplicates

# Lancer le scraper manuellement
cd packages/scraper
pnpm scrape

# Build mobile production
cd apps/mobile
eas build --platform android --profile production

# Soumettre au Play Store
eas submit --platform android --profile production
```

---

## ⚠️ Points d'Attention

1. **TradeDoubler Publisher ID** : Vérifie que `2457457` est le bon ID (pas juste l'ID du token)
2. **Service Account Google Play** : Assure-toi que le JSON est valide et a les bonnes permissions
3. **Variables d'environnement** : Vérifie que toutes les variables nécessaires sont dans `.env.local` et les secrets GitHub
4. **Scraper** : Continue de surveiller les erreurs après déploiement

---

## ✅ Prêt à Déployer ?

**OUI** si :
- ✅ Tous les secrets GitHub sont configurés
- ✅ Service Account Google Play est configuré
- ✅ Build production fonctionne localement (testé)
- ✅ App approuvée sur Google Play Console

**NON** si :
- ❌ Secrets manquants
- ❌ Erreurs dans le build
- ❌ Configuration incomplète

