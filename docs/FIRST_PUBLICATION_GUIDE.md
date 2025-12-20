# 🚀 Guide : Première Publication sur Google Play Store

Tu as été **approuvé sur Google Play Console** mais l'app n'est pas encore publiée. Voici les étapes pour publier la première version.

---

## ✅ État Actuel

- ✅ Compte Google Play Developer créé et approuvé
- ✅ App créée dans Play Console
- ✅ App approuvée (review passée)
- ⏳ **App pas encore publiée** (première version à publier)

---

## 📋 Étapes pour Publier la Première Version

### Étape 1 : Build l'App en Production

1. **Ouvre un terminal** et va dans le dossier mobile :
   ```bash
   cd apps/mobile
   ```

2. **Build l'app en production** (format AAB pour Play Store) :
   ```bash
   eas build --platform android --profile production
   ```

3. **Attends la fin du build** (5-15 minutes)
   - EAS va compiler l'app
   - Tu recevras un lien pour télécharger le fichier `.aab`

4. **Note le lien de téléchargement** ou télécharge le fichier `.aab`

---

### Étape 2 : Télécharger le Fichier AAB

1. **Va sur [expo.dev](https://expo.dev)** et connecte-toi
2. Va dans ton projet **"ThriftShop"**
3. Clique sur **"Builds"** dans le menu
4. Trouve le build **"production"** que tu viens de créer
5. **Télécharge le fichier `.aab`** (Android App Bundle)

⚠️ **Important** : Garde ce fichier `.aab` dans un endroit sûr, tu en auras besoin pour l'upload.

---

### Étape 3 : Upload dans Google Play Console

1. **Va sur [Google Play Console](https://play.google.com/console)**
2. **Sélectionne ton app** "ThriftShop"
3. Dans le menu de gauche, va dans **"Production"** (ou **"Production"**)
4. Clique sur **"Créer une version"** (ou **"Create new release"**)

---

### Étape 4 : Upload le Fichier AAB

1. Dans la page "Create new release", tu verras une section **"App bundles and APKs"**
2. Clique sur **"Upload"** (ou **"Téléverser"**)
3. **Sélectionne le fichier `.aab`** que tu as téléchargé
4. **Attends l'upload** (quelques minutes)
5. Une fois uploadé, tu verras :
   - Le nom de l'app
   - La version (ex: 1.0.0)
   - La taille du fichier

---

### Étape 5 : Remplir les Notes de Version

1. Fais défiler jusqu'à **"Release notes"** (ou **"Notes de version"**)
2. **Ajoute les notes de version** pour cette première publication :

```
Version 1.0.0 - Première version

✨ Fonctionnalités :
• Trouvez automatiquement les codes promo
• Plus de 10 000 boutiques supportées
• Codes depuis YouTube, TikTok et influenceurs
• Interface disponible en 16 langues européennes
• 100% gratuit, sans compte requis

🎯 Comment ça marche :
1. Installez ThriftShop
2. Faites vos achats normalement
3. L'app vous notifie quand des codes sont disponibles
4. Appliquez le meilleur code en un clic
5. Économisez ! 🎉

🔒 Vie privée :
• Aucune collecte de données personnelles
• Pas de publicité
• Transparent sur nos partenariats affiliés
```

3. **Clique sur "Enregistrer"** (ou **"Save"**)

---

### Étape 6 : Examiner et Soumettre

1. **Vérifie toutes les informations** :
   - ✅ Fichier AAB uploadé
   - ✅ Version correcte (1.0.0)
   - ✅ Notes de version remplies
   - ✅ Aucune erreur affichée

2. Clique sur **"Examiner la version"** (ou **"Review release"**)

3. **Vérifie les avertissements** (s'il y en a) :
   - Certains avertissements sont normaux pour la première publication
   - Vérifie qu'il n'y a pas d'erreurs bloquantes

4. Clique sur **"Démarrer le déploiement en production"** (ou **"Start rollout to Production"**)

5. **Confirme** que tu veux publier

---

### Étape 7 : Attendre la Publication

1. **L'app va être publiée** (généralement immédiatement ou en quelques heures)
2. **Tu recevras un email** de confirmation de Google Play
3. **L'app sera visible** sur Google Play Store dans les 24-48 heures

---

## 🔍 Vérifier que l'App est Publiée

### Méthode 1 : Via Play Console

1. Va dans **"Production"** → **"Releases"**
2. Tu devrais voir **"Live"** ou **"En ligne"** à côté de la version

### Méthode 2 : Via Google Play Store

1. Va sur [play.google.com](https://play.google.com)
2. Recherche **"ThriftShop"** ou **"me.thriftshop.app"**
3. L'app devrait apparaître dans les résultats

### Méthode 3 : URL Directe

Une fois publiée, l'URL sera :
```
https://play.google.com/store/apps/details?id=me.thriftshop.app
```

---

## 📝 Après la Première Publication

Une fois l'app publiée, tu peux :

### 1. Récupérer l'URL de l'App

1. Va dans Play Console → **"Store presence"** → **"Main store listing"**
2. Clique sur **"View on Google Play"**
3. **Copie l'URL** → C'est ton `NEXT_PUBLIC_ANDROID_APP_URL`

### 2. Configurer l'API Access (pour automatisation)

1. La section **"API access"** devrait maintenant être disponible
2. Suis le guide : `docs/GOOGLE_PLAY_SERVICE_ACCOUNT.md`
3. Configure le Service Account pour automatiser les publications suivantes

### 3. Ajouter l'URL dans GitHub Secrets

1. Va sur GitHub → Settings → Secrets → Actions
2. Ajoute `NEXT_PUBLIC_ANDROID_APP_URL` avec l'URL de l'app

---

## ⚠️ Problèmes Courants

### Erreur : "You need to complete your app's store listing"

**Solution** :
- Va dans **"Store presence"** → **"Main store listing"**
- Remplis tous les champs obligatoires :
  - Titre
  - Description courte
  - Description complète
  - Icône (512x512)
  - Feature graphic (1024x500)
  - Au moins 2 screenshots
  - Privacy Policy URL

### Erreur : "Data Safety form not completed"

**Solution** :
- Va dans **"Policy"** → **"Data safety"**
- Remplis le formulaire Data Safety
- Voir le guide : `docs/GOOGLE_PLAY_DATA_SAFETY.md`

### Erreur : "App signing key not configured"

**Solution** :
- Google Play va générer automatiquement une clé de signature
- Accepte la génération automatique lors de la première publication

### Le build EAS échoue

**Solution** :
- Vérifie que `EXPO_TOKEN` est configuré dans GitHub Secrets
- Vérifie que `eas.json` est correctement configuré
- Vérifie les logs EAS pour plus de détails

---

## ✅ Checklist Avant Publication

- [ ] Build production créé avec EAS (`eas build --platform android --profile production`)
- [ ] Fichier `.aab` téléchargé
- [ ] Store listing complété (titre, description, screenshots, etc.)
- [ ] Data Safety form rempli
- [ ] Privacy Policy URL ajoutée
- [ ] Notes de version préparées
- [ ] Fichier AAB uploadé dans Play Console
- [ ] Version examinée et soumise
- [ ] App publiée et visible sur Play Store

---

## 🎉 Une Fois Publié

1. **Félicitations !** 🎊 Ton app est maintenant sur Google Play
2. **Partage l'URL** avec tes utilisateurs
3. **Configure l'automatisation** pour les mises à jour futures
4. **Surveille les reviews** et les statistiques dans Play Console

---

## 📚 Ressources

- [Google Play Console](https://play.google.com/console)
- [EAS Build Dashboard](https://expo.dev)
- [Guide Data Safety](docs/GOOGLE_PLAY_DATA_SAFETY.md)
- [Guide Service Account](docs/GOOGLE_PLAY_SERVICE_ACCOUNT.md) (pour après la première publication)

---

**Besoin d'aide ?** Si tu rencontres un problème, vérifie les logs dans Play Console ou contacte le support Google Play.




















