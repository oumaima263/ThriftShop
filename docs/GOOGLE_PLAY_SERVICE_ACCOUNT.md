# 🔑 Guide : Créer un Service Account Google Play

Ce guide explique comment créer un **Service Account** pour publier automatiquement sur Google Play Store via GitHub Actions ou EAS.

---

## 📍 Où trouver le Service Account JSON

Le fichier JSON du Service Account se crée dans **Google Cloud Console** et doit être lié à ton **Google Play Console**.

---

## 🚀 Étapes pour créer le Service Account

### Étape 1 : Accéder à Google Cloud Console

1. Va sur [Google Cloud Console](https://console.cloud.google.com/)
2. Connecte-toi avec le **même compte Google** que ton Google Play Developer Account
3. Sélectionne ou crée un projet :
   - Si tu as déjà un projet, sélectionne-le
   - Sinon, clique sur **"Créer un projet"** → Donne un nom (ex: "ThriftShop") → Crée

### Étape 2 : Activer l'API Google Play Android Developer

1. Dans Google Cloud Console, va dans **"APIs & Services"** → **"Library"**
2. Recherche **"Google Play Android Developer API"**
3. Clique dessus et active l'API (bouton **"Enable"**)

### Étape 3 : Créer le Service Account

1. Va dans **"APIs & Services"** → **"Credentials"**
2. Clique sur **"+ CREATE CREDENTIALS"** → **"Service account"**
3. Remplis le formulaire :
   - **Service account name** : `thriftshop-play-publisher` (ou autre nom)
   - **Service account ID** : Généré automatiquement
   - **Description** : `Service account for automatic Google Play publishing`
4. Clique sur **"CREATE AND CONTINUE"**
5. **Étape "Grant this service account access to project"** :
   - Rôle : **"Editor"** (ou "Owner" si nécessaire)
   - Clique sur **"CONTINUE"**
6. **Étape "Grant users access to this service account"** :
   - Laisse vide (pas nécessaire)
   - Clique sur **"DONE"**

### Étape 4 : Créer la clé JSON

1. Dans la liste des Service Accounts, clique sur celui que tu viens de créer
2. Va dans l'onglet **"KEYS"**
3. Clique sur **"ADD KEY"** → **"Create new key"**
4. Sélectionne **"JSON"**
5. Clique sur **"CREATE"**
6. **Le fichier JSON se télécharge automatiquement** → Sauvegarde-le dans un endroit sûr !

⚠️ **IMPORTANT** : Ce fichier ne sera téléchargé qu'**une seule fois**. Si tu le perds, tu devras créer une nouvelle clé.

### Étape 5 : Lier le Service Account à Google Play Console

⚠️ **IMPORTANT** : La section "API access" peut ne pas être visible si :
- C'est ton **première app** sur Google Play
- Tu n'as pas encore **publié une première version** de l'app
- Ton compte est **nouveau** (moins de 24h)

**Solution** : Si tu ne vois pas "API access", tu peux :
1. **Publier manuellement la première version** (voir ci-dessous)
2. **Revenir ensuite** pour configurer l'API access et l'automatisation

#### 5.1 : Accéder à la section API access

1. Va sur [Google Play Console](https://play.google.com/console)
2. Dans le menu de gauche, cherche **"Setup"** (ou **"Paramètres"** en français)
3. Clique sur **"API access"** (ou **"Accès à l'API"**)
   - Si tu ne vois pas cette option :
     - Elle peut être dans **"Settings"** → **"API access"**
     - Ou directement : https://play.google.com/console/u/0/developers/[ton-compte]/api-access
     - **Si elle n'existe toujours pas** : Publie d'abord manuellement (voir section "Alternative : Publication manuelle")

#### 5.2 : Trouver l'email du Service Account

Avant de lier, tu dois récupérer l'email de ton Service Account :

1. Retourne dans [Google Cloud Console](https://console.cloud.google.com/)
2. Va dans **"IAM & Admin"** → **"Service Accounts"**
3. Clique sur le Service Account que tu as créé (ex: `thriftshop-play-publisher`)
4. **Copie l'email** qui s'affiche en haut (format : `thriftshop-play-publisher@[ton-project-id].iam.gserviceaccount.com`)
   - Exemple : `thriftshop-play-publisher@my-project-123456.iam.gserviceaccount.com`

#### 5.3 : Lier le Service Account

1. Retourne dans Google Play Console → **"API access"**
2. Tu verras une section **"Service accounts"** (en bas de la page)
3. Clique sur le bouton **"+ Link service account"** (ou **"+ Lier un compte de service"**)
4. Une popup s'ouvre avec un champ de texte
5. **Colle l'email du Service Account** que tu as copié à l'étape 5.2
6. Clique sur **"Link"** (ou **"Lier"**)
7. Le Service Account apparaît maintenant dans la liste avec le statut **"Linked"** (ou **"Lié"**)

⚠️ **Note** : Si tu ne vois pas le bouton "Link service account", c'est peut-être parce que :
- Tu n'es pas connecté avec le même compte Google que Google Cloud Console
- Tu n'as pas les permissions d'admin sur le compte Play Console
- L'API n'est pas encore activée dans Google Cloud

### Étape 6 : Accorder les permissions dans Play Console

Une fois le Service Account lié, tu dois lui donner les permissions pour publier ton app :

#### 6.1 : Accéder aux permissions

1. Dans Google Play Console → **"API access"**, trouve ton Service Account dans la liste
2. Tu verras une colonne **"Access"** (ou **"Accès"**) avec un bouton **"Grant access"** (ou **"Accorder l'accès"**)
3. Clique sur **"Grant access"**

#### 6.2 : Sélectionner l'application

1. Une nouvelle page s'ouvre : **"Grant access to service account"**
2. Tu verras une liste de tes applications
3. **Coche la case** à côté de ton app **"ThriftShop"** (ou le nom de ton app)
   - Si tu as plusieurs apps, tu peux en sélectionner plusieurs
4. Clique sur **"Next"** (ou **"Suivant"**)

#### 6.3 : Choisir les permissions

1. Tu verras une liste de permissions avec des cases à cocher
2. **Coche AU MINIMUM ces permissions** :
   - ✅ **"View app information and download bulk reports"**
     - Permet de voir les infos de l'app et télécharger des rapports
   - ✅ **"Manage production releases"**
     - **ESSENTIEL** : Permet de publier dans la track "Production"
   - ✅ **"Manage testing track releases"** (optionnel mais recommandé)
     - Permet de publier dans les tracks de test (internal, alpha, beta)
   - ✅ **"Manage store listing"** (optionnel)
     - Permet de modifier le store listing (description, screenshots, etc.)

3. **Permissions recommandées** :
   - ✅ **"View financial data, orders, and cancellation survey responses"** (si tu veux voir les stats de revenus)
   - ✅ **"Manage pricing & distribution"** (si tu veux changer le prix ou la distribution)

4. Clique sur **"Invite user"** (ou **"Inviter l'utilisateur"**)

#### 6.4 : Vérifier que c'est fait

1. Retourne dans **"API access"**
2. Ton Service Account devrait maintenant avoir :
   - Statut : **"Linked"** (ou **"Lié"**)
   - Access : **"Has access"** (ou **"A accès"**)
   - Un bouton **"View permissions"** (ou **"Voir les permissions"**)

3. Clique sur **"View permissions"** pour vérifier que les bonnes permissions sont accordées

✅ **C'est fait !** Ton Service Account peut maintenant publier automatiquement sur Google Play.

---

## 🔐 Ajouter le JSON dans GitHub Secrets

### Option 1 : Via l'interface GitHub

1. Va sur ton repo GitHub : `https://github.com/[ton-username]/[ton-repo]`
2. Va dans **"Settings"** → **"Secrets and variables"** → **"Actions"**
3. Clique sur **"New repository secret"**
4. **Name** : `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`
5. **Secret** : Ouvre le fichier JSON téléchargé, **copie TOUT le contenu** (de `{` jusqu'à `}`)
6. Colle le contenu complet dans le champ "Secret"
7. Clique sur **"Add secret"**

### Option 2 : Via GitHub CLI (si installé)

```bash
gh secret set GOOGLE_PLAY_SERVICE_ACCOUNT_JSON < google-play-service-account.json
```

---

## 📝 Format du fichier JSON

Le fichier JSON ressemble à ceci :

```json
{
  "type": "service_account",
  "project_id": "ton-project-id",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "thriftshop-play-publisher@ton-project-id.iam.gserviceaccount.com",
  "client_id": "123456789",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/..."
}
```

⚠️ **IMPORTANT** : Copie le fichier **en entier**, y compris les `{` et `}`.

---

## ✅ Vérifier que ça fonctionne

### Test avec EAS (localement)

1. Place le fichier JSON dans `apps/mobile/google-play-service-account.json`
2. Teste la soumission :
   ```bash
   cd apps/mobile
   eas submit --platform android --profile production
   ```

### Test avec GitHub Actions

1. Push un commit sur `main` (ou déclenche le workflow manuellement)
2. Le workflow devrait utiliser le secret `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`
3. Vérifie les logs dans GitHub Actions

---

## 🔒 Sécurité

- ❌ **NE COMMIT JAMAIS** le fichier JSON dans Git
- ✅ Ajoute `google-play-service-account.json` dans `.gitignore`
- ✅ Utilise uniquement les **GitHub Secrets** pour stocker le JSON
- ✅ Si le fichier est compromis, supprime-le et crée-en un nouveau

---

## 🆘 Dépannage

### Erreur : "Service account not linked"
- Vérifie que tu as bien lié le service account dans Play Console → API access
- Vérifie que l'email du service account est correct

### Erreur : "Permission denied"
- Vérifie que tu as accordé les bonnes permissions dans Play Console
- Vérifie que l'API "Google Play Android Developer API" est activée

### Erreur : "Invalid JSON"
- Vérifie que tu as copié le fichier JSON **en entier**
- Vérifie qu'il n'y a pas d'espaces ou de retours à la ligne en trop
- Le JSON doit commencer par `{` et finir par `}`

---

## 📚 Ressources

- [Documentation Google Play API](https://developers.google.com/android-publisher)
- [Documentation EAS Submit](https://docs.expo.dev/submit/introduction/)
- [GitHub Actions Secrets](https://docs.github.com/en/actions/security-guides/encrypted-secrets)

---

## ✅ Checklist

### Pour la première publication (manuelle) :
- [ ] Service Account créé dans Google Cloud Console (optionnel pour la première fois)
- [ ] API "Google Play Android Developer API" activée (optionnel pour la première fois)
- [ ] Build production créé avec EAS
- [ ] App publiée manuellement dans Play Console
- [ ] Première version approuvée et publiée

### Pour l'automatisation (après la première publication) :
- [ ] Service Account créé dans Google Cloud Console
- [ ] API "Google Play Android Developer API" activée
- [ ] Clé JSON téléchargée et sauvegardée
- [ ] Section "API access" visible dans Play Console
- [ ] Service Account lié dans Google Play Console
- [ ] Permissions accordées dans Play Console
- [ ] JSON ajouté dans GitHub Secrets (`GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`)
- [ ] Test de soumission réussi (optionnel)

**Résumé** : Pour la première fois, publie manuellement. Ensuite, configure l'API access pour automatiser les publications suivantes ! 🚀

