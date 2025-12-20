# 🔗 Guide : Trouver les URLs des Stores

Ce guide explique où trouver les URLs de chaque store pour les variables d'environnement.

---

## 📱 Google Play Store (Android)

### Variable : `NEXT_PUBLIC_ANDROID_APP_URL`

**Où trouver :**

1. Va sur [Google Play Console](https://play.google.com/console)
2. Sélectionne ton app **"ThriftShop"**
3. Va dans **"Store presence"** → **"Main store listing"** (ou **"Présence dans le store"** → **"Fiche principale"**)
4. Fais défiler jusqu'à la section **"App details"**
5. Tu verras un lien **"View on Google Play"** (ou **"Voir sur Google Play"**)
6. **Clique dessus** → Cela ouvre la page publique de ton app
7. **Copie l'URL** de la barre d'adresse

**Format de l'URL :**
```
https://play.google.com/store/apps/details?id=me.thriftshop.app
```

**Alternative** : Si l'app n'est pas encore publiée, l'URL sera disponible après la première publication.

---

## 🍎 iOS App Store

### Variable : `NEXT_PUBLIC_IOS_APP_URL`

**Où trouver :**

1. Va sur [App Store Connect](https://appstoreconnect.apple.com)
2. Connecte-toi avec ton compte Apple Developer
3. Va dans **"My Apps"** → Sélectionne **"ThriftShop"**
4. Va dans **"App Store"** → **"App Information"**
5. Fais défiler jusqu'à **"App Store URL"**
6. **Copie l'URL** affichée

**Format de l'URL :**
```
https://apps.apple.com/app/idXXXXXXXXXX
```

**Si l'app n'est pas encore publiée :**
- L'URL sera générée après la première soumission
- Tu peux la trouver dans App Store Connect → App Information → App Store URL

---

## 🌐 Chrome Web Store

### Variable : `NEXT_PUBLIC_CHROME_WEBSTORE_URL`

**Où trouver :**

1. Va sur [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Connecte-toi avec ton compte Google
3. Clique sur ton extension **"ThriftShop"**
4. Dans la page de l'extension, tu verras :
   - **"View in Chrome Web Store"** (ou **"Voir dans le Chrome Web Store"**)
   - Ou directement l'URL dans les détails

5. **Clique sur "View in Chrome Web Store"** → Ouvre la page publique
6. **Copie l'URL** de la barre d'adresse

**Format de l'URL :**
```
https://chrome.google.com/webstore/detail/thriftshop/[EXTENSION_ID]
```

**Alternative** : Si l'extension n'est pas encore publiée :
- L'URL sera générée après la première publication
- Tu peux la trouver dans le Developer Dashboard → Extension Details

**Trouver l'Extension ID :**
- Après publication, l'ID est dans l'URL de la page publique
- Ou dans le Developer Dashboard → Extension Details → Item ID

---

## 🦊 Firefox Add-ons (Mozilla)

### Variable : `NEXT_PUBLIC_FIREFOX_ADDON_URL`

**Où trouver :**

1. Va sur [Firefox Add-on Developer Hub](https://addons.mozilla.org/developers/)
2. Connecte-toi avec ton compte Mozilla
3. Va dans **"My Add-ons"** (ou **"Mes modules"**)
4. Clique sur ton extension **"ThriftShop"**
5. Dans la page de l'extension, tu verras :
   - **"View Listing"** (ou **"Voir la fiche"**)
   - Ou directement l'URL dans les détails

6. **Clique sur "View Listing"** → Ouvre la page publique
7. **Copie l'URL** de la barre d'adresse

**Format de l'URL :**
```
https://addons.mozilla.org/firefox/addon/thriftshop/
```

**Alternative** : Si l'extension n'est pas encore publiée :
- L'URL sera générée après la première publication
- Format standard : `https://addons.mozilla.org/firefox/addon/[slug]/`

---

## 🪟 Microsoft Edge Add-ons

### Variable : `NEXT_PUBLIC_EDGE_ADDON_URL`

**Où trouver :**

1. Va sur [Microsoft Edge Add-ons Developer Dashboard](https://partner.microsoft.com/dashboard/microsoftedge/)
2. Connecte-toi avec ton compte Microsoft
3. Va dans **"My Extensions"** (ou **"Mes extensions"**)
4. Clique sur ton extension **"ThriftShop"**
5. Dans la page de l'extension, tu verras :
   - **"View in Store"** (ou **"Voir dans le store"**)
   - Ou directement l'URL dans les détails

6. **Clique sur "View in Store"** → Ouvre la page publique
7. **Copie l'URL** de la barre d'adresse

**Format de l'URL :**
```
https://microsoftedge.microsoft.com/addons/detail/[EXTENSION_ID]
```

**Alternative** : Si l'extension n'est pas encore publiée :
- L'URL sera générée après la première publication
- Tu peux la trouver dans le Developer Dashboard → Extension Details

**Trouver l'Extension ID :**
- Après publication, l'ID est dans l'URL de la page publique
- Ou dans le Developer Dashboard → Extension Details → Product ID

---

## 🍎 Safari Extension / Mac App Store

### Variable : `NEXT_PUBLIC_SAFARI_EXTENSION_URL`

**Où trouver :**

Les extensions Safari sont distribuées via le **Mac App Store** (depuis macOS 11+).

1. Va sur [App Store Connect](https://appstoreconnect.apple.com)
2. Connecte-toi avec ton compte Apple Developer
3. Va dans **"My Apps"** → Sélectionne ton app **"ThriftShop"** (version macOS)
4. Va dans **"App Store"** → **"App Information"**
5. Fais défiler jusqu'à **"App Store URL"**
6. **Copie l'URL** affichée

**Format de l'URL :**
```
https://apps.apple.com/app/idXXXXXXXXXX
```

**Note** : Si tu publies une extension Safari standalone (pas via Mac App Store), l'URL sera différente. Consulte la documentation Apple pour les extensions Safari.

---

## 📝 Résumé des URLs

| Store | Variable | Format d'URL | Où trouver |
|-------|----------|--------------|------------|
| **Google Play** | `NEXT_PUBLIC_ANDROID_APP_URL` | `https://play.google.com/store/apps/details?id=me.thriftshop.app` | Play Console → Store presence → View on Google Play |
| **iOS App Store** | `NEXT_PUBLIC_IOS_APP_URL` | `https://apps.apple.com/app/idXXXXXXXXXX` | App Store Connect → App Information → App Store URL |
| **Chrome Web Store** | `NEXT_PUBLIC_CHROME_WEBSTORE_URL` | `https://chrome.google.com/webstore/detail/thriftshop/[ID]` | Chrome Developer Dashboard → View in Chrome Web Store |
| **Firefox Add-ons** | `NEXT_PUBLIC_FIREFOX_ADDON_URL` | `https://addons.mozilla.org/firefox/addon/thriftshop/` | Firefox Developer Hub → View Listing |
| **Edge Add-ons** | `NEXT_PUBLIC_EDGE_ADDON_URL` | `https://microsoftedge.microsoft.com/addons/detail/[ID]` | Edge Developer Dashboard → View in Store |
| **Safari/Mac App Store** | `NEXT_PUBLIC_SAFARI_EXTENSION_URL` | `https://apps.apple.com/app/idXXXXXXXXXX` | App Store Connect → App Information → App Store URL |

---

## ⚠️ Important

### Quand les URLs sont disponibles

- **Avant publication** : Les URLs ne sont pas encore disponibles
- **Après publication** : Les URLs sont générées automatiquement
- **Pour les tests** : Tu peux utiliser des URLs temporaires ou laisser vide jusqu'à la publication

### Comment les utiliser

1. **Dans GitHub Secrets** (pour les builds CI/CD) :
   - Va dans ton repo → Settings → Secrets → Actions
   - Ajoute chaque variable avec son URL

2. **Dans `.env.local`** (pour le développement local) :
   ```bash
   NEXT_PUBLIC_ANDROID_APP_URL="https://play.google.com/store/apps/details?id=me.thriftshop.app"
   NEXT_PUBLIC_IOS_APP_URL="https://apps.apple.com/app/idXXXXXXXXXX"
   NEXT_PUBLIC_CHROME_WEBSTORE_URL="https://chrome.google.com/webstore/detail/thriftshop/[ID]"
   # etc.
   ```

3. **Dans le code** : Ces variables sont utilisées dans le site web pour afficher les boutons "Télécharger" qui pointent vers les stores.

---

## 🔍 Vérifier que l'URL fonctionne

1. **Copie l'URL** depuis le store
2. **Ouvre-la dans un navigateur** (mode navigation privée)
3. **Vérifie** que la page de ton app/extension s'affiche correctement
4. **Teste le bouton de téléchargement** sur ton site web

---

## 📚 Ressources

- [Google Play Console](https://play.google.com/console)
- [App Store Connect](https://appstoreconnect.apple.com)
- [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
- [Firefox Add-on Developer Hub](https://addons.mozilla.org/developers/)
- [Microsoft Edge Add-ons Dashboard](https://partner.microsoft.com/dashboard/microsoftedge/)

---

## ✅ Checklist

- [ ] Google Play URL récupérée (après première publication)
- [ ] iOS App Store URL récupérée (après première soumission)
- [ ] Chrome Web Store URL récupérée (après première publication)
- [ ] Firefox Add-on URL récupérée (après première publication)
- [ ] Edge Add-on URL récupérée (après première publication)
- [ ] Safari Extension URL récupérée (après première publication)
- [ ] URLs ajoutées dans GitHub Secrets
- [ ] URLs ajoutées dans `.env.local` (pour dev local)
- [ ] URLs testées et fonctionnelles

Une fois toutes les URLs récupérées, ajoute-les dans les secrets GitHub et dans `.env.local` ! 🚀




















