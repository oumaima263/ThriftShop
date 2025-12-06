# 🏷️ ThriftShop - Comment ça marche ?

## Vue d'ensemble

ThriftShop aide les utilisateurs à économiser de l'argent en appliquant automatiquement des codes promo. Le système fonctionne différemment selon la plateforme.

---

## 🌐 Site Web (thriftshop.me)

### Fonctionnement
1. **Navigation** → L'utilisateur parcourt les codes sur thriftshop.me
2. **Sélection** → Clique sur "Shop Now" pour un code
3. **Redirection affiliée** → Page `/go/[merchant]` :
   - Copie automatique du code dans le presse-papier
   - Si le site supporte les codes en URL → code intégré dans l'URL
   - Redirection via lien affilié (ThriftShop gagne une commission)
4. **Achat** → L'utilisateur fait son achat

### Sites avec code dans l'URL (automatique)
```
✅ SHEIN        → ?couponCode=XXX
✅ ASOS         → ?promocode=XXX
✅ Boohoo       → ?promo_code=XXX
✅ PrettyLittleThing → ?coupon=XXX
✅ Gymshark     → ?discount=XXX
✅ HelloFresh   → ?c=XXX
✅ NordVPN      → ?coupon=XXX
```

### Sites SANS code dans l'URL
```
❌ Zalando, Nike, H&M, Amazon, Sephora...
→ Code copié, l'utilisateur doit coller manuellement
→ OU utiliser l'extension navigateur
```

---

## 🧩 Extension Navigateur (Chrome/Firefox/Edge/Safari)

### Installation
1. Installer depuis le store (Chrome Web Store, Firefox Add-ons, etc.)
2. Accepter les permissions

### Fonctionnement automatique
```
┌─────────────────────────────────────────────────────────────┐
│  Utilisateur visite un site e-commerce                      │
│                         ↓                                   │
│  Extension détecte le domaine (ex: zalando.fr)             │
│                         ↓                                   │
│  Recherche dans la base de codes ThriftShop                │
│                         ↓                                   │
│  Si codes disponibles → Affiche badge/popup                │
│                         ↓                                   │
│  Utilisateur arrive au checkout                            │
│                         ↓                                   │
│  Extension détecte le champ "code promo"                   │
│  (recherche: input[name*="promo"], input[name*="coupon"])  │
│                         ↓                                   │
│  Affiche overlay avec codes disponibles                    │
│                         ↓                                   │
│  Utilisateur clique → Code injecté automatiquement         │
│                         ↓                                   │
│  Cookie affilié déposé via iframe caché                    │
└─────────────────────────────────────────────────────────────┘
```

### Détection des champs promo

L'extension utilise plus de **200 patterns** pour détecter les champs de code promo sur tous les sites e-commerce. Voici la liste complète :

#### 1. Patterns par attribut `name`
```javascript
// Génériques (multi-langues)
input[name*="promo"]
input[name*="coupon"]
input[name*="voucher"]
input[name*="discount"]
input[name*="code"]
input[name*="gift"]
input[name*="reward"]

// Français
input[name*="reduction"]
input[name*="remise"]
input[name*="bon"]
input[name*="offre"]

// Allemand
input[name*="gutschein"]
input[name*="rabatt"]

// Espagnol
input[name*="descuento"]
input[name*="cupon"]
input[name*="oferta"]

// Italien
input[name*="sconto"]
input[name*="buono"]

// Portugais
input[name*="cupom"]
input[name*="desconto"]

// Néerlandais
input[name*="kortingscode"]
input[name*="actie"]

// Polonais
input[name*="kupon"]
input[name*="rabat"]

// Suédois/Nordique
input[name*="rabattkod"]
input[name*="kampanj"]
```

#### 2. Patterns par attribut `id`
```javascript
// IDs génériques
#promo-code, #promocode, #promoCode
#coupon-code, #couponcode, #couponCode
#discount-code, #discountcode, #discountCode
#voucher-code, #vouchercode, #voucherCode
#gift-code, #giftcode, #giftCode
#promo, #coupon, #voucher, #discount

// Shopify
#checkout_reduction_code
#discount-code-input
#ReductionCode
#checkout-discount-input

// WooCommerce
#coupon_code
#wc-coupon-code
#apply_coupon_code

// Magento
#coupon_code
#discount-coupon-form input
#block-discount input

// BigCommerce
#couponcode
#discount-code-field

// Prestashop
#discount_name
#code_promo

// OpenCart
#input-coupon
#coupon input

// Amazon
#spc-gcpromoinput
#gcAddPromotionCode
#gc-redemption-input
#promo-code-input

// eBay
#redemptionCode
#coupon-code-input

// Zalando
#promo-code-input
[data-testid="coupon-input"]

// ASOS
#promo-code
#discount-code-input

// Nike
#promoCode
#promo-code-input

// H&M
#coupon-field
#discountcode

// Adidas
#voucherCode
#promo-code-input

// SHEIN
#coupon-input
[data-test="coupon-input"]

// Booking.com
#bp_travel_purpose_voucher_code_input
#voucher_input

// AliExpress
#coupon-input-box

// Wish
#promo-code-input

// Target
#coupon-code-input

// Walmart
#coupon-code

// Best Buy
#coupon-code-input

// Sephora
#dwfrm_singleshipping_codeEntry_promoCode
#promo-code-input

// IKEA
#voucher-input
#promo-code-input

// Decathlon
#voucherCodeInput

// Fnac
#coupon_code

// Cdiscount
#promotion-code

// La Redoute
#promo-code-input

// Darty
#input-promo-code

// Boulanger
#coupon-field

// Leroy Merlin
#promo-code-input

// Conforama
#discount-code

// But
#promo-code-input

// ManoMano
#coupon-input

// Vinted
#promo-code-input

// Veepee (VP)
#code-promo-input

// Showroomprive
#promo-code

// Brandalley
#discount-code-input

// Spartoo
#coupon_code

// Sarenza
#promo-code-input

// JD Sports
#coupon-code-input

// Foot Locker
#promo-code-input

// Courir
#discount-code

// Go Sport
#coupon-code

// Intersport
#promo-code-input
```

#### 3. Patterns par attribut `placeholder`
```javascript
// Anglais
input[placeholder*="promo code"]
input[placeholder*="coupon code"]
input[placeholder*="discount code"]
input[placeholder*="voucher code"]
input[placeholder*="gift card"]
input[placeholder*="enter code"]
input[placeholder*="redeem code"]
input[placeholder*="apply code"]

// Français
input[placeholder*="code promo"]
input[placeholder*="code de réduction"]
input[placeholder*="code promotionnel"]
input[placeholder*="bon de réduction"]
input[placeholder*="entrez votre code"]
input[placeholder*="saisir code"]

// Allemand
input[placeholder*="gutscheincode"]
input[placeholder*="rabattcode"]
input[placeholder*="aktionscode"]
input[placeholder*="gutschein eingeben"]

// Espagnol
input[placeholder*="código promocional"]
input[placeholder*="código de descuento"]
input[placeholder*="cupón"]
input[placeholder*="introducir código"]

// Italien
input[placeholder*="codice sconto"]
input[placeholder*="codice promozionale"]
input[placeholder*="inserisci codice"]

// Portugais
input[placeholder*="código promocional"]
input[placeholder*="cupom de desconto"]
input[placeholder*="inserir código"]

// Néerlandais
input[placeholder*="kortingscode"]
input[placeholder*="actiecode"]
input[placeholder*="voer code in"]

// Polonais
input[placeholder*="kod promocyjny"]
input[placeholder*="kod rabatowy"]
input[placeholder*="wpisz kod"]

// Suédois
input[placeholder*="rabattkod"]
input[placeholder*="kampanjkod"]
input[placeholder*="ange kod"]

// Danois
input[placeholder*="rabatkode"]
input[placeholder*="kampagnekode"]

// Norvégien
input[placeholder*="rabattkode"]
input[placeholder*="kampanjekode"]

// Finnois
input[placeholder*="alennuskoodi"]
input[placeholder*="tarjouskoodi"]

// Tchèque
input[placeholder*="slevový kód"]
input[placeholder*="promo kód"]

// Hongrois
input[placeholder*="kuponkód"]
input[placeholder*="kedvezménykód"]

// Roumain
input[placeholder*="cod promoțional"]
input[placeholder*="cod reducere"]

// Grec
input[placeholder*="κωδικός κουπονιού"]
input[placeholder*="κωδικός έκπτωσης"]
```

#### 4. Patterns par attribut `class`
```javascript
// Classes génériques
.promo-code, .promocode, .promo_code
.coupon-code, .couponcode, .coupon_code
.discount-code, .discountcode, .discount_code
.voucher-code, .vouchercode, .voucher_code
.gift-code, .giftcode, .gift_code

// Bootstrap/UI frameworks
.promo-input, .coupon-input, .discount-input
.code-input, .voucher-input

// E-commerce platforms
.checkout-promo-code
.cart-coupon-code
.order-promo-input
.apply-code-input
```

#### 5. Patterns par `data-*` attributes (modern React/Vue sites)
```javascript
[data-testid*="coupon"]
[data-testid*="promo"]
[data-testid*="discount"]
[data-testid*="voucher"]

[data-cy*="coupon"]
[data-cy*="promo"]
[data-automation*="coupon"]
[data-automation*="promo"]

[data-qa*="coupon"]
[data-qa*="promo"]

[data-component="promo-code"]
[data-component="coupon-input"]
[data-field="promoCode"]
[data-field="couponCode"]
```

#### 6. Patterns par `aria-label`
```javascript
[aria-label*="promo"]
[aria-label*="coupon"]
[aria-label*="discount"]
[aria-label*="code"]
[aria-label*="voucher"]
[aria-label*="gift card"]
[aria-label*="code promo"]
[aria-label*="gutschein"]
```

#### 7. Patterns contextuels (parent elements)
```javascript
// Labels associés
label[for*="promo"] + input
label[for*="coupon"] + input
label:contains("promo") + input
label:contains("code") ~ input

// Divs/Sections containers
.promo-section input
.coupon-section input
.discount-section input
#promo-container input
#coupon-container input

// Forms spécifiques
form[action*="coupon"] input
form[action*="promo"] input
form[id*="coupon"] input
form[id*="promo"] input
form.coupon-form input
form.promo-form input
```

#### 8. Patterns de boutons "Appliquer" associés
```javascript
// Détection du bouton pour confirmer le champ
button[type="submit"]:contains("Apply")
button[type="submit"]:contains("Appliquer")
button[type="submit"]:contains("Einlösen")
button[type="submit"]:contains("Aplicar")
button:contains("Redeem")
button:contains("Valider")
button:contains("OK")

// IDs de boutons courants
#apply-promo, #applyPromo
#apply-coupon, #applyCoupon
#submit-coupon
#btn-apply-promo
```

#### 9. Exclusions (ce qui n'est PAS un champ promo)
```javascript
// Exclure ces champs même s'ils contiennent "code"
input[type="password"]
input[name*="zip"], input[name*="postal"]
input[name*="phone"], input[name*="tel"]
input[name*="card"], input[name*="cc"]
input[name*="cvv"], input[name*="cvc"]
input[name*="security"]
input[autocomplete="cc-number"]
input[autocomplete="current-password"]
input[autocomplete="new-password"]
```

### Injection du code
```javascript
1. Trouver le champ input
2. Simuler la frappe (input.value = code)
3. Déclencher les événements (input, change, blur)
4. Trouver le bouton "Appliquer" 
5. Cliquer automatiquement
```

---

## 🤖 Application Android

### Méthode : AccessibilityService

Android permet aux apps d'avoir accès à l'écran via les services d'accessibilité. C'est ce qu'utilisent les apps comme les gestionnaires de mots de passe.

### Activation (une seule fois)
```
1. Ouvrir l'app ThriftShop
2. Cliquer "Activer Auto-Fill"
3. Redirection vers Paramètres > Accessibilité
4. Trouver "ThriftShop" dans la liste
5. Activer le service
6. Confirmer "Autoriser"
```

### Fonctionnement
```
┌─────────────────────────────────────────────────────────────┐
│  Utilisateur ouvre une app shopping (Amazon, Zalando...)    │
│                         ↓                                   │
│  AccessibilityService détecte l'app (package name)         │
│  Ex: com.amazon.mshop.android.shopping                     │
│                         ↓                                   │
│  Recherche codes pour ce merchant dans le cache            │
│                         ↓                                   │
│  Utilisateur navigue vers le checkout                      │
│                         ↓                                   │
│  Service scanne tous les EditText visibles                 │
│  Recherche hints: "promo", "coupon", "code", "rabais"      │
│                         ↓                                   │
│  Champ détecté → Affiche notification/overlay              │
│  "3 codes disponibles pour Amazon"                         │
│                         ↓                                   │
│  Utilisateur sélectionne un code                           │
│                         ↓                                   │
│  Service injecte le texte dans le EditText                 │
│  node.performAction(ACTION_SET_TEXT, Bundle(code))         │
└─────────────────────────────────────────────────────────────┘
```

### Apps supportées (exemples)
```kotlin
val KNOWN_APPS = mapOf(
    "com.amazon.mshop.android.shopping" to "amazon.fr",
    "com.zalando.android" to "zalando.fr",
    "com.asos.app" to "asos.com",
    "com.nike.omega" to "nike.com",
    "com.hm.goe" to "hm.com",
    "com.shein.android" to "shein.com",
    "com.booking" to "booking.com",
    // ... etc
)
```

### Sécurité & Vie privée
- ❌ Ne lit PAS les mots de passe
- ❌ Ne lit PAS les données bancaires
- ❌ Ne lit PAS les emails/messages
- ✅ Détecte UNIQUEMENT les champs "code promo"
- ✅ Fonctionne UNIQUEMENT sur les apps e-commerce connues

---

## 🍎 Application iOS

### ⚠️ Limitations Apple

Apple ne permet PAS l'équivalent de l'AccessibilityService Android. Les apps ne peuvent pas :
- Lire le contenu d'autres apps
- Injecter du texte dans d'autres apps
- Accéder à l'écran en arrière-plan

### Solutions implémentées

#### 1. Safari Web Extension (pour Safari uniquement)
```
Fonctionne comme l'extension Chrome, mais dans Safari iOS.

Activation:
1. Paramètres > Safari > Extensions
2. Activer "ThriftShop"
3. Autoriser sur tous les sites web

Fonctionnement:
- Identique à l'extension desktop
- Détecte les champs promo dans Safari
- Injecte le code automatiquement
```

#### 2. Custom Keyboard Extension (pour TOUTES les apps) ⭐

C'est la solution principale pour iOS !

```
┌─────────────────────────────────────────────────────────────┐
│  Activation (une seule fois)                                │
│  1. Paramètres > Général > Clavier > Claviers              │
│  2. Ajouter un clavier > ThriftShop Codes                  │
│  3. Autoriser l'accès complet (pour suggestions)            │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  Utilisation                                                │
│                                                             │
│  1. Ouvrir une app shopping (Amazon, SHEIN, etc.)          │
│                                                             │
│  2. Aller au checkout, toucher le champ "code promo"       │
│                                                             │
│  3. Changer de clavier (🌐) → ThriftShop Codes             │
│                                                             │
│  4. Le clavier affiche les codes disponibles:              │
│     ┌─────────────────────────────────────────────┐        │
│     │ 🏷️ ThriftShop     Codes pour Amazon         │        │
│     ├─────────────────────────────────────────────┤        │
│     │ [SAVE20 • 20%] [FREESHIP] [EXTRA10 • 10€]  │        │
│     ├─────────────────────────────────────────────┤        │
│     │ [🏷️ ThriftShop]              [🌐 Clavier]  │        │
│     └─────────────────────────────────────────────┘        │
│                                                             │
│  5. Toucher un code → Inséré automatiquement !             │
└─────────────────────────────────────────────────────────────┘
```

#### 3. Clipboard + Notification (fallback)
```
Si l'utilisateur n'utilise pas le clavier personnalisé:
1. Copie le code dans le presse-papier
2. Envoie une notification "Code SAVE20 copié ! Collez-le au checkout."
3. L'utilisateur colle manuellement
```

### Synchronisation des codes
```
┌─────────────────────────────────────────────────────────────┐
│  App principale ThriftShop                                  │
│           │                                                 │
│           │ Télécharge les codes depuis l'API               │
│           ↓                                                 │
│  ┌─────────────────────┐                                   │
│  │    App Groups       │  ← Stockage partagé iOS           │
│  │ group.me.thriftshop │                                   │
│  └─────────────────────┘                                   │
│           │                                                 │
│           ├──────────────┬──────────────┐                  │
│           ↓              ↓              ↓                  │
│   Safari Extension  Keyboard Ext   Widget (futur)          │
│                                                             │
│   Tous ont accès aux mêmes codes en cache !                │
└─────────────────────────────────────────────────────────────┘
```

---

## 💰 Système d'affiliation

### Comment ThriftShop gagne de l'argent

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  1. Utilisateur clique sur "Shop Now"                       │
│                         ↓                                   │
│  2. Redirection via lien affilié AWIN/CJ/Amazon            │
│     https://awin1.com/cread.php?awinmid=XXX&ued=zalando.fr │
│                         ↓                                   │
│  3. Cookie affilié déposé (30-90 jours)                    │
│                         ↓                                   │
│  4. Utilisateur fait un achat                              │
│                         ↓                                   │
│  5. Le réseau d'affiliation attribue la vente à ThriftShop │
│                         ↓                                   │
│  6. ThriftShop reçoit 1-10% du montant de l'achat          │
│                                                             │
│  💡 L'utilisateur ne paie PAS plus cher !                   │
│     La commission vient de la marge du marchand.           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Réseaux d'affiliation utilisés
| Réseau | Marchands | Commission moyenne |
|--------|-----------|-------------------|
| AWIN | Zalando, ASOS, Nike, H&M, Booking... | 2-8% |
| CJ Affiliate | NordVPN, Surfshark, Expedia... | 5-40% |
| Amazon Associates | Amazon | 1-3% |
| ShareASale | Reebok, Wayfair, Etsy... | 3-10% |

---

## 📊 Flux de données

```
┌────────────────────────────────────────────────────────────────────┐
│                         SCRAPER                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   YouTube    │  │   TikTok     │  │  Sites Web   │             │
│  │ Descriptions │  │ Descriptions │  │  Coupons     │             │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘             │
│         │                 │                 │                      │
│         └────────────────┼─────────────────┘                      │
│                          ↓                                         │
│                   Extraction codes                                 │
│                   Validation                                       │
│                   Score qualité                                    │
│                          ↓                                         │
│                    ┌──────────┐                                    │
│                    │ DATABASE │                                    │
│                    │ Prisma   │                                    │
│                    └────┬─────┘                                    │
│                         │                                          │
└─────────────────────────┼──────────────────────────────────────────┘
                          │
         ┌────────────────┼────────────────┐
         ↓                ↓                ↓
    ┌─────────┐     ┌──────────┐     ┌──────────┐
    │   API   │     │   Web    │     │  Mobile  │
    │ Express │     │ Next.js  │     │   Apps   │
    └─────────┘     └──────────┘     └──────────┘
         │                │                │
         └────────────────┼────────────────┘
                          ↓
                    ┌──────────┐
                    │   USER   │
                    │  Saves   │
                    │  Money!  │
                    └──────────┘
```

---

## 🔐 Sécurité & Confidentialité

### Ce que nous collectons
- ✅ Codes utilisés (anonymisé, pour statistiques)
- ✅ Merchants visités (pour améliorer les suggestions)

### Ce que nous ne collectons PAS
- ❌ Mots de passe
- ❌ Données bancaires
- ❌ Emails/Messages
- ❌ Historique de navigation complet
- ❌ Données personnelles identifiantes

### Conformité
- ✅ RGPD (Europe)
- ✅ CCPA (Californie)
- ✅ Politique de confidentialité : thriftshop.me/privacy

---

## 🌍 Langues supportées

| Langue | Code | Web | Extension | iOS | Android |
|--------|------|-----|-----------|-----|---------|
| Français | fr | ✅ | ✅ | ✅ | ✅ |
| English | en | ✅ | ✅ | ✅ | ✅ |
| Deutsch | de | ✅ | ✅ | ✅ | ✅ |
| Español | es | ✅ | ✅ | ✅ | ✅ |
| Italiano | it | ✅ | ✅ | ✅ | ✅ |
| Português | pt | ✅ | ✅ | ✅ | ✅ |
| Nederlands | nl | ✅ | ✅ | ✅ | ✅ |
| Polski | pl | ✅ | ✅ | ✅ | ✅ |
| Română | ro | ✅ | ✅ | ✅ | ✅ |
| Česky | cs | ✅ | ✅ | ✅ | ✅ |
| Magyar | hu | ✅ | ✅ | ✅ | ✅ |
| Svenska | sv | ✅ | ✅ | ✅ | ✅ |
| Dansk | da | ✅ | ✅ | ✅ | ✅ |
| Suomi | fi | ✅ | ✅ | ✅ | ✅ |
| Norsk | no | ✅ | ✅ | ✅ | ✅ |
| Ελληνικά | el | ✅ | ✅ | ✅ | ✅ |

---

## 📱 Résumé par plateforme

| Plateforme | Méthode | Auto-fill | Où ça marche |
|------------|---------|-----------|--------------|
| **Web** | Page `/go/` + URL params | Semi-auto | Tous les sites |
| **Chrome/Firefox/Edge** | Extension | ✅ Auto | Tous les sites |
| **Safari macOS** | Extension | ✅ Auto | Tous les sites |
| **Safari iOS** | Safari Web Extension | ✅ Auto | Safari uniquement |
| **iOS Apps** | Clavier personnalisé | Manuel (1 tap) | Toutes les apps |
| **Android navigateur** | Extension Chrome | ✅ Auto | Tous les sites |
| **Android Apps** | AccessibilityService | ✅ Auto | Toutes les apps connues |

---

*Documentation ThriftShop v1.0 - Décembre 2024*

