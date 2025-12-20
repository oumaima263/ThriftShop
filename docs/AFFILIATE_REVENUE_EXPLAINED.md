# 💰 Guide : Comment tu es Rémunéré avec les Merchants

Ce guide explique comment fonctionne la rémunération via les réseaux d'affiliation (AWIN, Amazon, TradeDoubler, etc.).

---

## 🎯 Principe de Base

Quand un utilisateur clique sur un code promo et achète quelque chose :
1. **L'utilisateur clique** sur le lien d'affiliation (généré par ThriftShop)
2. **L'utilisateur achète** sur le site du merchant (ex: Zalando, Amazon, etc.)
3. **Le merchant paie une commission** au réseau d'affiliation (AWIN, Amazon, etc.)
4. **Le réseau d'affiliation te paie** (ThriftShop) une partie de cette commission
5. **Tu reçois l'argent** sur ton compte bancaire

---

## 📊 Réseaux d'Affiliation Configurés

### 1. **AWIN** (Principal en Europe)

**Comment ça marche :**
- **Publisher ID** : `2687410` (ton compte AWIN)
- **Fonctionnement** : La plupart des merchants européens sont sur AWIN
- **Exemples de merchants** : Zalando, ASOS, Nike, Adidas, Sephora, etc.

**Rémunération :**
- **Commission** : Variable selon le merchant (généralement 3-15% du montant de la vente)
- **Frais AWIN** : ~25% de la commission (tu reçois ~75% de la commission brute)
- **Exemple** :
  - Vente de 100€ sur Zalando
  - Commission Zalando : 5% = 5€
  - Frais AWIN (25%) : 1.25€
  - **Tu reçois : 3.75€**

**Paiement :**
- **Fréquence** : Mensuel
- **Seuil minimum** : Généralement 20€
- **Méthode** : Virement bancaire ou PayPal

---

### 2. **Amazon Associates** (Multi-locale EU)

**Comment ça marche :**
- **Tags par locale** :
  - Amazon FR (Club Partenaires Amazon) : `1475147513505-21`
  - Amazon ES (Afiliados de Amazon.es) : `1475147513585-21`
  - Amazon IT (Programma Affiliazione di Amazon.it) : `147514751350b-21`
  - Amazon DE (Amazon.de PartnerNet) : `147514751350d-21`
  - Amazon UK (Amazon.co.uk Associates) : `147514751350f-21`
- **Fonctionnement** : Le système détecte automatiquement le domaine Amazon et utilise le tag correspondant
- **Merchants** : amazon.fr, amazon.de, amazon.es, amazon.it, amazon.co.uk

**Rémunération :**
- **Commission** : Variable selon la catégorie (1-10% généralement)
  - Électronique : 1-4%
  - Mode : 4-10%
  - Autres : Variable
- **Frais** : Aucun (Amazon paie directement)
- **Exemple** :
  - Vente de 100€ sur Amazon FR (catégorie mode)
  - Commission Amazon : 4% = 4€
  - **Tu reçois : 4€** (pas de frais intermédiaire)

**Paiement :**
- **Fréquence** : Mensuel (60 jours après la fin du mois)
- **Seuil minimum** : 10€
- **Méthode** : Virement bancaire ou chèque

---

### 3. **TradeDoubler**

**Comment ça marche :**
- **Publisher ID** : `2457457` (à vérifier)
- **Fonctionnement** : Réseau européen, surtout pour le travel et retail
- **Merchants** : Variable selon les partenariats

**Rémunération :**
- **Commission** : Variable selon le merchant
- **Frais TradeDoubler** : ~25% de la commission
- **Exemple** :
  - Vente de 100€
  - Commission merchant : 5% = 5€
  - Frais TradeDoubler (25%) : 1.25€
  - **Tu reçois : 3.75€**

**Paiement :**
- **Fréquence** : Mensuel
- **Seuil minimum** : Généralement 25€
- **Méthode** : Virement bancaire

---

## 🔄 Comment ça Fonctionne Techniquement

### Étape 1 : L'utilisateur clique sur un code

```
Utilisateur → ThriftShop → Lien affilié → Merchant
```

**Exemple avec Zalando via AWIN :**
```
https://www.awin1.com/cread.php?awinmid=14339&awinaffid=2687410&ued=https://www.zalando.fr
```

### Étape 2 : Cookie déposé

- Le réseau d'affiliation (AWIN) dépose un **cookie** dans le navigateur de l'utilisateur
- **Durée du cookie** : Généralement 30 jours (selon le merchant)
- Si l'utilisateur achète dans les 30 jours, tu reçois la commission

### Étape 3 : Achat effectué

- L'utilisateur achète sur le site du merchant
- Le merchant détecte le cookie d'affiliation
- Le merchant enregistre la vente dans le réseau d'affiliation

### Étape 4 : Commission créditée

- Le réseau d'affiliation crédite ton compte
- Tu peux voir les ventes dans le dashboard (AWIN, Amazon, etc.)
- Le paiement arrive selon la fréquence configurée

---

## 📈 Exemple Concret : Zalando via AWIN

### Scénario :
1. **Utilisateur** cherche un code promo pour Zalando
2. **ThriftShop** affiche un code : "SAVE20"
3. **Utilisateur clique** → Redirigé via lien AWIN
4. **Utilisateur achète** 150€ de vêtements sur Zalando
5. **Commission Zalando** : 5% = 7.50€
6. **Frais AWIN** : 25% de 7.50€ = 1.88€
7. **Tu reçois** : 7.50€ - 1.88€ = **5.62€**

### Timeline :
- **Jour 0** : Clic sur le lien
- **Jour 1** : Achat effectué
- **Jour 30-60** : Commission créditée dans ton compte AWIN
- **Mois suivant** : Paiement sur ton compte bancaire (si seuil atteint)

---

## 💵 Calcul de la Rémunération

### Formule Générale :

```
Rémunération = (Montant de la vente × Taux de commission) × (1 - Frais réseau)
```

### Exemples par Réseau :

#### AWIN :
```
Rémunération = (Vente × Commission merchant) × 0.75
```

#### Amazon :
```
Rémunération = Vente × Commission Amazon
(Pas de frais intermédiaire)
```

#### TradeDoubler :
```
Rémunération = (Vente × Commission merchant) × 0.75
```

---

## 📊 Tableau Comparatif

| Réseau | Commission Typique | Frais Réseau | Rémunération Nette | Paiement |
|--------|-------------------|--------------|-------------------|----------|
| **AWIN** | 3-15% | 25% | 2.25-11.25% | Mensuel (seuil 20€) |
| **Amazon** | 1-10% | 0% | 1-10% | Mensuel (seuil 10€) |
| **TradeDoubler** | 3-12% | 25% | 2.25-9% | Mensuel (seuil 25€) |
| **CJ Affiliate** | 2-10% | Variable | Variable | Mensuel |

---

## 🎯 Merchants et leurs Réseaux

### Merchants sur AWIN (Principal) :
- Zalando (5% commission)
- ASOS (4-6% commission)
- Nike (3-5% commission)
- Adidas (3-5% commission)
- Sephora (4-6% commission)
- Booking.com (Variable)
- Fnac (Variable)
- Et 100+ autres merchants européens

### Merchants sur Amazon :
- Amazon FR (1-10% selon catégorie)
- Amazon DE (1-10% selon catégorie)
- Amazon ES (1-10% selon catégorie)
- Amazon IT (1-10% selon catégorie)
- Amazon UK (1-10% selon catégorie)

### Merchants sur TradeDoubler :
- Variable selon les partenariats
- Principalement travel et retail

---

## 📱 Où Voir tes Revenus

### 1. Dashboard AWIN
- URL : https://ui.awin.com
- Connecte-toi avec ton compte (Publisher ID: 2687410)
- Va dans **"Reports"** → **"Transactions"**
- Tu verras :
  - Nombre de clics
  - Nombre de ventes
  - Montant des commissions
  - Statut des paiements

### 2. Dashboard Amazon Associates
- URL : https://affiliate-program.amazon.com
- Connecte-toi avec ton compte Amazon
- Va dans **"Reports"** → **"Earnings"**
- Tu verras :
  - Clics
  - Commandes
  - Commissions
  - Paiements

### 3. Dashboard TradeDoubler
- URL : https://publishers.tradedoubler.com
- Connecte-toi avec ton compte
- Va dans **"Reports"** → **"Statistics"**

---

## 💰 Estimation de Revenus

### Scénario Conservateur :
- **1000 utilisateurs/jour** qui utilisent des codes
- **Taux de conversion** : 2% (20 achats/jour)
- **Panier moyen** : 50€
- **Commission moyenne** : 4%
- **Frais réseau** : 25% (AWIN)

**Calcul journalier :**
```
20 achats × 50€ × 4% × 75% = 30€/jour
```

**Calcul mensuel :**
```
30€ × 30 jours = 900€/mois
```

### Scénario Optimiste :
- **10 000 utilisateurs/jour**
- **Taux de conversion** : 3%
- **Panier moyen** : 75€
- **Commission moyenne** : 5%

**Calcul mensuel :**
```
300 achats/jour × 75€ × 5% × 75% × 30 jours = 25 312€/mois
```

⚠️ **Note** : Ce sont des estimations. Les revenus réels dépendent de nombreux facteurs.

---

## 🔍 Comment Maximiser les Revenus

### 1. Optimiser le Taux de Conversion
- Afficher les codes avec le meilleur taux de réussite
- Mettre en avant les codes exclusifs
- Améliorer l'UX pour faciliter les clics

### 2. Choisir les Meilleurs Merchants
- Prioriser les merchants avec les meilleures commissions
- Focus sur les merchants populaires (Zalando, Amazon, etc.)
- Éviter les merchants avec commissions trop faibles

### 3. Diversifier les Réseaux
- Ne pas dépendre uniquement d'AWIN
- Ajouter Amazon (pas de frais)
- Ajouter d'autres réseaux selon les opportunités

### 4. Tracker et Analyser
- Surveiller les performances dans chaque dashboard
- Identifier les merchants les plus rentables
- Ajuster la stratégie en conséquence

---

## ⚠️ Points Importants

### 1. Cookies et Attribution
- Les commissions sont attribuées selon le **dernier cookie** déposé
- Si un utilisateur clique sur plusieurs liens d'affiliation, seul le dernier compte
- **Durée des cookies** : Généralement 30 jours

### 2. Retours et Annulations
- Si un utilisateur **retourne un produit**, la commission est **annulée**
- Les réseaux d'affiliation gèrent automatiquement les retours
- Tu verras les ajustements dans ton dashboard

### 3. Paiements et Seuils
- Chaque réseau a un **seuil minimum** pour le paiement
- Si tu n'atteins pas le seuil, le montant est reporté au mois suivant
- Les paiements arrivent généralement **30-60 jours** après la fin du mois

### 4. Transparence
- **Important** : Tu dois déclarer clairement les liens d'affiliation
- C'est déjà fait dans ThriftShop (disclosure sur chaque code)
- Respecte les règles de chaque réseau

---

## 📚 Ressources

- [Dashboard AWIN](https://ui.awin.com)
- [Dashboard Amazon Associates](https://affiliate-program.amazon.com)
- [Dashboard TradeDoubler](https://publishers.tradedoubler.com)
- [Documentation AWIN](https://help.awin.com)
- [Documentation Amazon Associates](https://affiliate-program.amazon.com/help)

---

## ✅ Résumé

**Comment tu es rémunéré :**
1. ✅ **Principalement via AWIN** pour les merchants européens (Zalando, ASOS, Nike, etc.)
2. ✅ **Via Amazon Associates** pour Amazon (pas de frais intermédiaire)
3. ✅ **Via TradeDoubler** pour certains merchants spécifiques
4. ✅ **Commissions variables** selon le merchant (3-15% généralement)
5. ✅ **Frais réseau** : ~25% pour AWIN/TradeDoubler, 0% pour Amazon
6. ✅ **Paiements mensuels** sur ton compte bancaire

**Pour maximiser les revenus :**
- Focus sur les merchants avec les meilleures commissions
- Optimiser le taux de conversion
- Diversifier les réseaux
- Tracker et analyser les performances

---

**Questions ?** Consulte les dashboards de chaque réseau pour voir tes revenus en temps réel ! 💰




















