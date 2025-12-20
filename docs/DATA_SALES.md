# 📊 Vente de Données Anonymisées - Guide Complet

## 🎯 Vue d'Ensemble

ThriftShop collecte et vend des **données anonymisées** sur les comportements d'achat des utilisateurs. Toutes les données sont **complètement anonymisées** et **conformes au RGPD**.

---

## 🔒 Conformité RGPD

### Anonymisation Garantie

- ✅ **Aucune PII** (Personally Identifiable Information)
- ✅ **IDs utilisateur hashés** (SHA-256 avec salt)
- ✅ **Valeurs arrondies** (montants arrondis à €10, temps à 5 min)
- ✅ **Pays uniquement** (pas de ville, pas d'adresse IP complète)
- ✅ **Catégories générales** (pas de produits spécifiques)

### Consentement Utilisateur

- Les utilisateurs doivent **consentir explicitement** à la collecte
- Consentement géré via `/api/user/consent/data-collection`
- Les utilisateurs peuvent **révoquer leur consentement** à tout moment
- Les données peuvent être **supprimées sur demande**

---

## 📋 Données Collectées

### Données Disponibles

| Champ | Description | Anonymisation |
|-------|-------------|---------------|
| `purchaseDate` | Date d'achat | Date complète (OK) |
| `merchantId` | ID du marchand | ID interne (OK) |
| `categoryId` | Catégorie | ID interne (OK) |
| `orderValue` | Valeur commande | Arrondi à €10 |
| `discountAmount` | Montant économisé | Montant exact (OK) |
| `discountPercent` | % de réduction | Pourcentage exact (OK) |
| `codeUsed` | Code utilisé ? | Boolean (OK) |
| `codeSource` | Source du code | Source générale (OK) |
| `timeToCheckout` | Temps jusqu'au checkout | Arrondi à 5 min |
| `pagesVisited` | Pages visitées | Arrondi à 5 pages |
| `codesTried` | Codes essayés | Plafonné à 5+ |
| `country` | Pays | Code pays uniquement |
| `deviceType` | Type d'appareil | desktop/mobile/tablet |
| `platform` | Plateforme | extension/mobile/web |
| `productCategory` | Catégorie produit | Catégorie générale |

### Données NON Collectées

- ❌ Email
- ❌ Nom
- ❌ Adresse
- ❌ Numéro de téléphone
- ❌ Adresse IP complète
- ❌ Identifiants de session complets
- ❌ Produits spécifiques achetés
- ❌ Informations de paiement

---

## 🛒 API pour Clients B2B

### Authentification

Tous les endpoints nécessitent une **API Key** et un **API Secret** :

```bash
curl -H "X-API-Key: your-api-key" \
     -H "X-API-Secret: your-api-secret" \
     https://api.thriftshop.me/api/data-sales/purchase-behavior
```

### Endpoints Disponibles

#### 1. GET `/api/data-sales/purchase-behavior`

Récupérer des données anonymisées avec filtres.

**Query Parameters :**
- `merchantIds` : IDs des marchands (comma-separated)
- `categoryIds` : IDs des catégories (comma-separated)
- `countries` : Codes pays (comma-separated, ex: FR,DE,ES)
- `dateFrom` : Date de début (ISO format)
- `dateTo` : Date de fin (ISO format)
- `deviceTypes` : desktop,mobile,tablet
- `platforms` : WEB_EXTENSION,MOBILE_APP,WEBSITE
- `codeUsed` : true/false
- `minOrderValue` : Valeur minimale (€)
- `maxOrderValue` : Valeur maximale (€)
- `limit` : Nombre de résultats (max 1000)
- `offset` : Pagination offset

**Exemple :**
```bash
curl -H "X-API-Key: your-key" \
     -H "X-API-Secret: your-secret" \
     "https://api.thriftshop.me/api/data-sales/purchase-behavior?countries=FR,DE&dateFrom=2024-01-01&limit=100"
```

#### 2. GET `/api/data-sales/purchase-behavior/export`

Exporter les données en CSV.

**Mêmes paramètres que ci-dessus**

**Exemple :**
```bash
curl -H "X-API-Key: your-key" \
     -H "X-API-Secret: your-secret" \
     "https://api.thriftshop.me/api/data-sales/purchase-behavior/export?countries=FR" \
     -o purchase-data.csv
```

#### 3. GET `/api/data-sales/stats`

Statistiques agrégées (ne compte pas dans le quota).

**Exemple :**
```bash
curl -H "X-API-Key: your-key" \
     -H "X-API-Secret: your-secret" \
     "https://api.thriftshop.me/api/data-sales/stats"
```

---

## 💰 Modèles de Tarification

### 1. Pay Per Record
- **Prix** : €0.10 - €0.50 par enregistrement
- **Quota** : Illimité
- **Billing** : Mensuel selon utilisation

### 2. Monthly Subscription
- **Prix** : €500 - €5000/mois
- **Quota** : 5,000 - 50,000 enregistrements/mois
- **Billing** : Fixe mensuel

### 3. Annual License
- **Prix** : €5,000 - €50,000/an
- **Quota** : Illimité
- **Billing** : Annuel

### 4. Custom Contract
- **Prix** : Négociable
- **Quota** : Sur mesure
- **Billing** : Selon contrat

---

## 📊 Dashboard Admin

### Gestion des Clients

**Créer un client :**
```bash
POST /api/admin/data-sales/clients
{
  "name": "John Doe",
  "company": "Retail Analytics Inc",
  "email": "john@retailanalytics.com",
  "contractType": "MONTHLY_SUBSCRIPTION",
  "monthlyQuota": 10000,
  "monthlyFee": 2000,
  "allowedCountries": ["FR", "DE", "ES"],
  "dateRangeStart": "2024-01-01"
}
```

**Lister les clients :**
```bash
GET /api/admin/data-sales/clients
```

**Mettre à jour un client :**
```bash
PUT /api/admin/data-sales/clients/:id
{
  "isActive": true,
  "monthlyQuota": 15000
}
```

### Statistiques Globales

```bash
GET /api/admin/data-sales/stats
```

Retourne :
- Total d'enregistrements disponibles
- Nombre de clients
- Clients actifs
- Revenus totaux
- Accès ce mois-ci

---

## 🔧 Configuration Technique

### Variables d'Environnement

```env
# Salt pour l'anonymisation (CHANGEZ EN PRODUCTION!)
ANONYMIZATION_SALT=your-secure-random-salt-here
```

### Migration de la Base de Données

```bash
cd packages/database
pnpm db:push
```

Cela créera les tables :
- `AnonymizedPurchaseBehavior`
- `DataSaleClient`
- `DataSaleAccess`
- `DataSaleInvoice`

---

## 📈 Exemples d'Utilisation

### Pour les Retailers

**Question** : "Quels codes promo fonctionnent le mieux pour ma catégorie ?"
```bash
GET /api/data-sales/purchase-behavior?categoryIds=CAT123&codeUsed=true&limit=1000
```

### Pour les Market Researchers

**Question** : "Quel est le comportement d'achat moyen en France ?"
```bash
GET /api/data-sales/purchase-behavior?countries=FR&limit=5000
```

### Pour les Data Analysts

**Question** : "Quel est le temps moyen jusqu'au checkout sur mobile ?"
```bash
GET /api/data-sales/purchase-behavior?deviceTypes=mobile&limit=10000
```

---

## ⚠️ Limitations et Restrictions

### Restrictions par Client

Chaque client peut avoir des restrictions :
- **Marchands autorisés** : Liste de merchantIds
- **Pays autorisés** : Liste de codes pays
- **Catégories autorisées** : Liste de categoryIds
- **Plage de dates** : Date de début/fin
- **Quota mensuel** : Limite d'enregistrements/mois

### Rate Limiting

- **Max 1000 enregistrements** par requête
- **Quota mensuel** : Respecté automatiquement
- **Rate limit** : 100 requêtes/minute par client

---

## 🔐 Sécurité

### API Keys

- Générées automatiquement lors de la création du client
- Stockées en base de données (devrait être hashées avec bcrypt)
- Peuvent être régénérées si compromise

### Audit Trail

Tous les accès sont loggés dans `DataSaleAccess` :
- Date d'accès
- Méthode d'accès (API, export, dashboard)
- Paramètres de requête
- Facturation automatique

---

## 📞 Support

Pour créer un compte client ou obtenir un devis :
- **Email** : data-sales@thriftshop.me
- **Dashboard Admin** : https://admin.thriftshop.me/data-sales

---

## ✅ Checklist de Conformité RGPD

- [x] Données complètement anonymisées
- [x] Consentement utilisateur requis
- [x] Possibilité de révoquer le consentement
- [x] Suppression des données sur demande
- [x] Documentation transparente
- [x] Audit trail complet
- [x] Contrats clients avec clauses RGPD
- [x] Chiffrement des données en transit (HTTPS)
- [x] Accès restreint par API key

---

**Note** : Ce système est conçu pour être **100% conforme au RGPD** tout en permettant la monétisation de données anonymisées.





