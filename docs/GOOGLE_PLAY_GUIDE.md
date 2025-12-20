# 🤖 Guide Publication Google Play Store

## Prérequis
- Compte Google Play Developer ($25 one-time)
- Node.js installé
- EAS CLI installé

---

## Étape 1 : Installer EAS CLI

```bash
npm install -g eas-cli
eas login
```

---

## Étape 2 : Configurer le projet EAS

```bash
cd apps/mobile
eas init
```

Cela va créer un `projectId` dans ton compte Expo.

---

## Étape 3 : Build l'APK/AAB

### Pour tester (APK) :
```bash
cd apps/mobile
eas build --platform android --profile preview
```

### Pour le Play Store (AAB) :
```bash
cd apps/mobile
eas build --platform android --profile production
```

---

## Étape 4 : Créer l'app sur Play Console

1. Va sur https://play.google.com/console
2. Clique **"Créer une application"**
3. Remplis :
   - **Nom** : ThriftShop - Codes Promo Auto
   - **Langue par défaut** : Français
   - **Type** : Application
   - **Gratuit/Payant** : Gratuit

---

## Étape 5 : Infos du Store Listing

### Titre (max 30 caractères)
```
ThriftShop - Codes Promo
```

### Description courte (max 80 caractères)
```
Trouvez et appliquez automatiquement les meilleurs codes promo. Économisez !
```

### Description complète
```
🛒 THRIFTSHOP - LÀ OÙ LES COUPONS SONT ROIS !

Économisez automatiquement sur chaque achat en ligne avec ThriftShop, votre assistant codes promo intelligent.

✨ FONCTIONNALITÉS :

🔍 DÉTECTION AUTOMATIQUE
ThriftShop détecte automatiquement les pages de paiement et recherche les codes promo disponibles.

💰 APPLICATION EN UN CLIC
Les codes trouvés sont testés automatiquement. Le meilleur code est appliqué en un clic - sans copier-coller !

📊 CLASSEMENT TRANSPARENT
Nous classons les codes par TAUX DE RÉUSSITE, pas par nos commissions. Voyez les vrais avis des utilisateurs sur chaque code.

🔒 VIE PRIVÉE RESPECTÉE
• Aucune collecte de données personnelles
• Pas de suivi de navigation
• Jamais de publicité
• Transparent sur nos partenariats affiliés

🌍 FONCTIONNE PARTOUT
Compatible avec 10 000+ boutiques en ligne en Europe et dans le monde.

💡 COMMENT ÇA MARCHE :
1. Installez ThriftShop
2. Faites vos achats normalement
3. L'app vous notifie quand des codes sont disponibles
4. Appliquez le meilleur code en un clic
5. Économisez ! 🎉

🤝 TRANSPARENCE TOTALE :
Certaines boutiques nous versent une petite commission. C'est clairement indiqué sur chaque code. Nous ne cachons JAMAIS nos partenariats affiliés, et le statut d'affiliation n'affecte PAS le classement des codes.

⭐ POURQUOI THRIFTSHOP ?
• 100% Gratuit pour toujours
• Pas de compte requis
• Fonctionne instantanément
• Vrais avis utilisateurs sur chaque code
• Transparent sur notre fonctionnement

Téléchargez maintenant et commencez à économiser sur chaque achat !

Questions ? support@thriftshop.me
```

---

## Étape 6 : Assets graphiques requis

| Asset | Dimensions | Fichier |
|-------|------------|---------|
| Icône | 512 x 512 | `icon-512.png` |
| Feature Graphic | 1024 x 500 | À créer |
| Screenshots | Min 2 | 1080 x 1920 (portrait) |

### Générer le Feature Graphic :
```bash
node scripts/generate-feature-graphic.js
```

---

## Étape 7 : Déclaration Data Safety

### Données NON collectées :
- ❌ Localisation
- ❌ Informations personnelles
- ❌ Informations financières
- ❌ Santé et fitness
- ❌ Messages
- ❌ Photos/Vidéos
- ❌ Fichiers audio
- ❌ Contacts
- ❌ Calendrier

### Données collectées (anonymisées) :
- ✅ Identifiants d'appareil (analytics)
- ✅ Interactions avec l'app (amélioration du service)

### Pratiques de sécurité :
- ✅ Données chiffrées en transit
- ✅ Données supprimables sur demande
- ❌ Données NON vendues à des tiers

---

## Étape 8 : Catégorie et classement

- **Catégorie** : Shopping
- **Classement du contenu** : Tout public (Everyone)
- **Contient des annonces** : Non
- **Achats intégrés** : Non

---

## Étape 9 : Upload et soumission

1. Dans Play Console, va dans **"Production"** → **"Créer une version"**
2. Upload le fichier `.aab` généré par EAS
3. Ajoute les notes de version :
```
Version 1.0.0
• Première version de ThriftShop
• Trouvez automatiquement les codes promo
• Plus de 10 000 boutiques supportées
• Interface disponible en 16 langues européennes
```
4. Clique **"Enregistrer"** puis **"Examiner la version"**
5. Soumets pour review

---

## Délais de review
- **Première soumission** : 3-7 jours
- **Mises à jour** : 1-3 jours

---

## Commandes utiles

```bash
# Vérifier le statut du build
eas build:list

# Télécharger le build
eas build:download

# Soumettre directement (après config)
eas submit --platform android
```

---

## Checklist avant soumission

- [ ] Compte Google Play Developer créé ($25)
- [ ] EAS configuré avec projectId
- [ ] Build AAB généré
- [ ] Icône 512x512
- [ ] Feature graphic 1024x500
- [ ] Au moins 2 screenshots
- [ ] Description complète
- [ ] Data Safety rempli
- [ ] Privacy Policy URL : https://thriftshop.me/privacy























