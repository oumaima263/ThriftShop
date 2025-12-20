# Changelog - Système de Logging Centralisé

## Résumé

Implémentation complète d'un système de logging centralisé pour :
1. **Tracker les paiements sans cookie affilié** - Détecter les conversions où le cookie affilié n'était pas présent
2. **Logger toutes les erreurs** - Centraliser toutes les erreurs du système (extension, mobile, API, scraper)

## Changements

### 1. Base de Données

**Nouveau modèle : `ConversionLog`**
- Enregistre les événements de conversion (paiements) avec ou sans cookie affilié
- Champs : `merchantId`, `domain`, `platform`, `codeId`, `orderValue`, `savings`, `hadAffiliateCookie`, `detectionMethod`, `status`
- Relations : `merchant`, `code`, `user`

**Modèle existant amélioré : `ErrorLog`**
- Déjà existant, maintenant utilisé par le service de logging centralisé

### 2. Service de Logging

**Fichier : `packages/api/src/services/loggingService.ts`**
- `logError()` - Logger une erreur avec anonymisation automatique
- `logConversion()` - Logger une conversion avec détection de cookie
- Anonymisation automatique des IPs et URLs
- Extraction automatique du navigateur/OS depuis User-Agent

### 3. API Endpoints

**Conversion Tracking :**
- `POST /api/conversion/report` - Signaler une conversion depuis extension/mobile
- `GET /api/conversion/check-cookie` - Vérifier si un cookie affilié devrait être présent

**Admin - Conversions :**
- `GET /api/admin/conversions` - Liste des conversions avec filtres
- `GET /api/admin/conversions/stats` - Statistiques (taux de cookie, revenu perdu)
- `PATCH /api/admin/conversions/:id` - Mettre à jour le statut

**Admin - Erreurs :**
- `GET /api/admin/errors` - Liste des erreurs (existant, amélioré)
- `GET /api/admin/errors/stats` - Statistiques par type/plateforme

### 4. Extension Browser

**Fichier : `apps/extension/src/content/conversionTracker.ts`**
- `checkAffiliateCookie()` - Vérifier si cookie affilié est présent
- `detectPurchaseCompletion()` - Détecter les pages de confirmation de commande
- `extractOrderValue()` - Extraire la valeur de la commande depuis la page
- `extractSavings()` - Extraire les économies depuis la page
- `reportConversion()` - Reporter la conversion à l'API
- `monitorPurchaseCompletion()` - Monitorer pour détecter l'achat

**Intégration :**
- Monitoring automatique après application d'un code (auto-apply ou manuel)
- Détection des pages de confirmation
- Extraction automatique de la valeur de commande et économies

### 5. Mobile App (Android)

**Fichier : `apps/mobile/android/app/src/main/kotlin/me/thriftshop/app/accessibility/ConversionTracker.kt`**
- `checkAffiliateCookie()` - Vérifier si cookie affilié devrait être présent
- `reportConversion()` - Reporter la conversion à l'API
- Gestion de session ID et user ID

**Intégration :**
- Monitoring automatique après application d'un code via Accessibility Service
- Reporting de conversion avec détection de cookie

### 6. Dashboard Admin

**Pages créées :**
- `/admin/conversions` - Liste des conversions avec filtres et statistiques
- `/admin/errors` - Liste des erreurs avec filtres et statistiques

**Fonctionnalités :**
- Filtres par domaine, plateforme, statut, présence de cookie
- Statistiques : taux de cookie, revenu perdu, répartition par plateforme
- Actions : mettre à jour le statut, ajouter des notes

### 7. Corrections Build Mobile

**Fichiers modifiés :**
- `packages/database/package.json` - Ajout de `postinstall` et configuration Prisma schema path
- `apps/mobile/eas.json` - Ajout de `PUPPETEER_SKIP_DOWNLOAD` dans tous les profils de build
- `.npmrc` - Configuration globale pour skip Puppeteer download
- `package.json` - Ajout de `db:generate` dans postinstall

## Prochaines Étapes

1. **Détection de cookie côté client** - Implémenter la détection réelle des cookies AWIN, CJ, Amazon, TradeDoubler
2. **Détection d'achat mobile** - Améliorer la détection de confirmation d'achat sur mobile (deep links, app state)
3. **Alertes automatiques** - Email/Slack quand taux de cookie < seuil
4. **Dashboard amélioré** - Graphiques, export CSV, filtres avancés

## Fichiers Créés

- `packages/api/src/services/loggingService.ts`
- `packages/api/src/routes/conversion.ts`
- `apps/extension/src/content/conversionTracker.ts`
- `apps/mobile/android/app/src/main/kotlin/me/thriftshop/app/accessibility/ConversionTracker.kt`
- `apps/web/src/app/admin/conversions/page.tsx`
- `apps/web/src/app/admin/errors/page.tsx`
- `docs/LOGGING_SYSTEM.md`

## Fichiers Modifiés

- `packages/database/prisma/schema.prisma` - Ajout modèle `ConversionLog`
- `packages/api/src/middleware/errorHandler.ts` - Logging automatique des erreurs
- `packages/api/src/routes/admin.ts` - Endpoints conversions
- `packages/api/src/index.ts` - Route conversion
- `apps/extension/src/content/index.ts` - Intégration monitoring conversion
- `apps/mobile/android/app/src/main/kotlin/me/thriftshop/app/accessibility/CouponAccessibilityService.kt` - Intégration monitoring
- `apps/web/src/app/admin/page.tsx` - Liens vers nouvelles pages
- `packages/database/package.json` - Configuration Prisma
- `apps/mobile/eas.json` - Variables d'environnement build
- `.npmrc` - Configuration globale
- `package.json` - Postinstall script




















