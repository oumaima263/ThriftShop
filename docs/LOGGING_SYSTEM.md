# Système de Logging Centralisé

## Vue d'ensemble

ThriftShop dispose d'un système de logging centralisé pour :
1. **Tracker les paiements sans cookie affilié** - Détecter les conversions où le cookie affilié n'était pas présent
2. **Logger toutes les erreurs** - Centraliser toutes les erreurs du système (extension, mobile, API, scraper)

## Architecture

### 1. Modèles de Base de Données

#### `ConversionLog`
Enregistre les événements de conversion (paiements) avec ou sans cookie affilié.

**Champs principaux :**
- `merchantId`, `domain` - Marchand concerné
- `userId`, `sessionId` - Utilisateur (anonymisé)
- `platform` - Extension, Mobile App, Website
- `codeId` - Code promo utilisé
- `orderValue`, `savings` - Valeur commande et économies
- `hadAffiliateCookie` - **Critique** : Si le cookie affilié était présent
- `affiliateNetworkId` - Réseau affilié qui aurait dû être utilisé
- `detectionMethod` - Comment la conversion a été détectée
- `status` - NEW, VERIFIED, FALSE_POSITIVE, INVESTIGATING, RESOLVED

#### `ErrorLog`
Enregistre toutes les erreurs du système.

**Champs principaux :**
- `type` - Type d'erreur (CODE_INJECTION_FAILED, API_ERROR, etc.)
- `message`, `stack` - Détails de l'erreur
- `platform` - WEB_EXTENSION, MOBILE_APP, WEBSITE, API, SCRAPER
- `domain`, `url` - Contexte de l'erreur
- `status` - NEW, INVESTIGATING, FIXED, WONT_FIX, DUPLICATE

### 2. Service de Logging

**Fichier :** `packages/api/src/services/loggingService.ts`

**Fonctions principales :**
- `logError(params)` - Logger une erreur
- `logConversion(params)` - Logger une conversion

**Fonctionnalités :**
- Anonymisation automatique des IPs (2 premiers octets seulement)
- Anonymisation des URLs (suppression des query params)
- Extraction automatique du navigateur/OS depuis User-Agent
- Fallback vers console si la base de données échoue

### 3. Endpoints API

#### Conversion Tracking

**POST `/api/conversion/report`**
- Signalement d'une conversion depuis l'extension/mobile
- Paramètres : `domain`, `platform`, `detectionMethod`, `hadAffiliateCookie`, `orderValue`, etc.

**GET `/api/conversion/check-cookie`**
- Vérifier si un cookie affilié devrait être présent pour un domaine
- Retourne le nom du cookie à vérifier côté client

#### Admin - Conversion Logs

**GET `/api/admin/conversions`**
- Liste des conversions avec filtres (domain, platform, status, hadCookie)
- Pagination
- Inclut infos merchant, code, user

**GET `/api/admin/conversions/stats`**
- Statistiques globales :
  - Total conversions
  - Conversions sans cookie vs avec cookie
  - Taux de cookie
  - Répartition par plateforme
  - Top domaines
  - Revenu estimé perdu

**PATCH `/api/admin/conversions/:id`**
- Mettre à jour le statut d'une conversion
- Ajouter des notes

#### Admin - Error Logs

**GET `/api/admin/errors`**
- Liste des erreurs avec filtres
- Déjà existant, amélioré avec le nouveau système

**GET `/api/admin/errors/stats`**
- Statistiques par type, plateforme, statut, domaine

## Intégration

### Extension Browser

**À ajouter dans `apps/extension/src/content/index.ts` :**

```typescript
// Après auto-apply ou application manuelle
async function reportConversion(domain: string, codeId: string, orderValue?: number) {
  // Vérifier si cookie affilié est présent
  const cookieCheck = await fetch(`${API_BASE_URL}/api/conversion/check-cookie?domain=${domain}&platform=WEB_EXTENSION`);
  const cookieData = await cookieCheck.json();
  
  // Détecter le cookie (à implémenter selon le réseau)
  const hasCookie = checkAffiliateCookie(cookieData.data.cookieName);
  
  // Reporter la conversion
  await fetch(`${API_BASE_URL}/api/conversion/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      domain,
      codeId,
      orderValue,
      hadAffiliateCookie: hasCookie,
      detectionMethod: 'EXTENSION_AUTO_APPLY',
      platform: 'WEB_EXTENSION',
    }),
  });
}
```

### Mobile App (Android/iOS)

**À ajouter dans le service d'accessibilité et le clavier :**

```kotlin
// Android - CouponAccessibilityService.kt
private suspend fun reportConversion(domain: String, codeId: String, orderValue: Double?) {
    val cookieCheck = URL("$API_BASE_URL/api/conversion/check-cookie?domain=$domain&platform=MOBILE_APP")
    // ... vérifier cookie ...
    
    val response = URL("$API_BASE_URL/api/conversion/report").openConnection() as HttpURLConnection
    response.requestMethod = "POST"
    response.setRequestProperty("Content-Type", "application/json")
    // ... envoyer données ...
}
```

### API

**Déjà intégré :**
- `errorHandler.ts` - Log automatique de toutes les erreurs API
- Toutes les erreurs sont capturées et loggées

### Scraper

**Déjà intégré :**
- Erreurs loggées dans `scrapingConfig.lastError`
- Peut être synchronisé vers `ErrorLog` via admin API si nécessaire

## Dashboard Admin

### Vue Conversions

**URL :** `/admin/conversions`

**Fonctionnalités :**
- Liste des conversions sans cookie (priorité)
- Filtres : domaine, plateforme, statut
- Statistiques : taux de cookie, revenu perdu
- Actions : marquer comme vérifié, ajouter notes

### Vue Erreurs

**URL :** `/admin/errors`

**Fonctionnalités :**
- Liste des erreurs par statut
- Filtres : type, plateforme, domaine
- Statistiques : répartition par type/plateforme
- Actions : résoudre, marquer comme duplicate

## Métriques Clés

### Conversions
- **Taux de cookie** : % de conversions avec cookie affilié
- **Revenu perdu** : Somme des `orderValue` pour conversions sans cookie
- **Top domaines** : Domaines avec le plus de conversions sans cookie

### Erreurs
- **Erreurs par type** : Identifier les problèmes récurrents
- **Erreurs par plateforme** : Où les erreurs se produisent le plus
- **Taux de résolution** : % d'erreurs résolues

## Prochaines Étapes

1. **Implémenter la détection de cookie côté extension/mobile**
   - Détecter les cookies AWIN, CJ, Amazon, TradeDoubler
   - Vérifier avant de reporter la conversion

2. **Créer le dashboard admin**
   - Interface pour visualiser les logs
   - Actions de résolution

3. **Alertes automatiques**
   - Email/Slack quand taux de cookie < seuil
   - Alertes pour erreurs critiques

4. **Synchronisation scraper**
   - Endpoint pour synchroniser `scrapingConfig.lastError` vers `ErrorLog`

## Privacy & Anonymisation

- **IPs** : Seuls les 2 premiers octets sont stockés
- **URLs** : Query params et chemins utilisateur supprimés
- **User IDs** : Optionnels, seulement si utilisateur connecté
- **Session IDs** : Utilisés pour grouper les événements, pas pour tracking individuel




















