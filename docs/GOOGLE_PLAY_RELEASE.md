# Guide de Publication Google Play Store

## 🚨 Erreurs Courantes et Solutions

### Erreur 1: "Vous devez importer un APK ou un Android App Bundle"

**Problème :** Vous essayez de créer une release sans avoir uploadé de fichier .aab

**Solution :**

1. **Builder l'App Bundle** :
   ```bash
   cd apps/mobile
   eas build --platform android --profile production
   ```

2. **Attendre la fin du build** (15-30 minutes)
   - Surveiller sur : https://expo.dev/accounts/qalamsoftware/projects/thriftshop/builds

3. **Télécharger le .aab** depuis le dashboard EAS

4. **Dans Google Play Console** :
   - Aller dans "Production" ou "Tests internes"
   - Cliquer sur "Créer une release"
   - **D'abord** : Cliquer sur "Ajouter depuis votre ordinateur" ou "Télécharger depuis EAS"
   - **Uploader le fichier .aab**
   - **Ensuite** : Ajouter les notes de version
   - Sauvegarder

---

### Erreur 2: "Vous ne pouvez pas déployer cette release, car elle ne permet à aucun utilisateur actuel d'effectuer une mise à jour"

**Problème :** Cette erreur apparaît généralement si :
- C'est la première release et vous n'avez pas encore de version en production
- Le `versionCode` est inférieur ou égal à une version déjà publiée

**Solution :**

1. **Vérifier le versionCode** dans `apps/mobile/app.json` :
   ```json
   {
     "expo": {
       "android": {
         "versionCode": 2  // ← Doit être > à toute version déjà publiée
       }
     }
   }
   ```

2. **Pour la première release** :
   - Si c'est vraiment la première fois, cette erreur peut apparaître
   - Assurez-vous d'avoir uploadé le fichier .aab **avant** de créer la release
   - Essayez de créer la release dans "Tests internes" d'abord (plus permissif)

3. **Vérifier les versions existantes** :
   - Dans Google Play Console → "Production" ou "Tests internes"
   - Voir les versions déjà publiées
   - Votre `versionCode` doit être supérieur

---

### Erreur 3: "Cette release ne permet pas d'ajouter ni de supprimer des app bundles"

**Problème :** Cette erreur est souvent liée au fait qu'aucun fichier .aab n'a été uploadé

**Solution :**

1. **S'assurer d'avoir uploadé le .aab** :
   - Dans la page de création de release
   - Section "App bundles et APK"
   - Cliquer sur "Ajouter depuis votre ordinateur"
   - Sélectionner le fichier .aab téléchargé depuis EAS

2. **Vérifier le format** :
   - Le fichier doit être un `.aab` (Android App Bundle)
   - Pas un `.apk` (pour les releases de production)

---

### Avertissement: Déclaration d'identifiant publicitaire (Android 13+)

**Avertissement :** 
> Vous devez remplir la déclaration d'identifiant publicitaire pour publier une appli qui cible Android 13 (API 33).

**Solution :**

ThriftShop **n'utilise PAS** d'identifiant publicitaire. Voici comment le déclarer :

1. **Dans Google Play Console** :
   - Aller dans "Politique et programmes" → "Identifiant publicitaire"
   - Ou directement : https://play.google.com/console/u/0/developers/.../app/.../policy/ads-id

2. **Remplir la déclaration** :
   - Sélectionner : **"Non, mon application n'utilise pas d'identifiant publicitaire"**
   - Sauvegarder

3. **Vérifier le manifeste** (déjà fait) :
   - L'app n'a pas la permission `com.google.android.gms.permission.AD_ID`
   - C'est correct, on n'en a pas besoin

**Note :** Cet avertissement n'empêche pas la publication, mais il faut le remplir avant la mise en production.

---

## 📋 Checklist Complète pour une Release

### Avant de Builder

- [ ] `versionCode` incrémenté dans `app.json` (actuellement: 2)
- [ ] `version` mise à jour si nécessaire (actuellement: "1.0.0")
- [ ] Notes de version préparées (voir `ANDROID_RELEASE.md`)

### Build

- [ ] Lancer `eas build --platform android --profile production`
- [ ] Attendre la fin du build (15-30 min)
- [ ] Télécharger le fichier .aab depuis EAS dashboard

### Dans Google Play Console

- [ ] Aller dans "Tests internes" (ou "Production")
- [ ] Cliquer sur "Créer une release"
- [ ] **Uploader le fichier .aab** (section "App bundles et APK")
- [ ] Ajouter les notes de version (copier depuis `ANDROID_RELEASE.md`)
- [ ] Remplir la déclaration d'identifiant publicitaire (si pas encore fait)
- [ ] Sauvegarder la release
- [ ] Examiner la release (vérifier les erreurs)
- [ ] Publier la release

---

## 🔄 Processus Complet (Étape par Étape)

### 1. Préparer la Release

```bash
# Vérifier la version
cat apps/mobile/app.json | grep -A 2 '"android"'

# S'assurer que versionCode est > à la dernière version publiée
# Actuellement: versionCode: 2
```

### 2. Builder l'App Bundle

```bash
cd apps/mobile
eas build --platform android --profile production
```

**Surveiller le build :**
- Dashboard EAS : https://expo.dev/accounts/qalamsoftware/projects/thriftshop/builds
- Ou dans le terminal avec `eas build:list`

### 3. Télécharger le .aab

Une fois le build terminé :
- Aller sur le dashboard EAS
- Cliquer sur le build réussi
- Télécharger le fichier `.aab`

### 4. Uploader sur Google Play Console

1. **Aller sur Google Play Console** :
   - https://play.google.com/console
   - Sélectionner l'app "ThriftShop"

2. **Créer une release** :
   - Menu gauche : "Tests internes" (ou "Production")
   - Cliquer sur "Créer une release"

3. **Uploader le .aab** :
   - Section "App bundles et APK"
   - Cliquer sur "Ajouter depuis votre ordinateur"
   - Sélectionner le fichier `.aab` téléchargé
   - Attendre l'upload (peut prendre quelques minutes)

4. **Ajouter les notes de version** :
   - Section "Notes de version"
   - Copier-coller depuis `docs/ANDROID_RELEASE.md`
   - Format avec balises `<en-US>`, `<fr-FR>`, etc.

5. **Remplir la déclaration d'identifiant publicitaire** (si première fois) :
   - Menu "Politique et programmes" → "Identifiant publicitaire"
   - Sélectionner "Non, mon application n'utilise pas d'identifiant publicitaire"
   - Sauvegarder

6. **Sauvegarder la release** :
   - Cliquer sur "Enregistrer"
   - Vérifier qu'il n'y a pas d'erreurs

7. **Examiner et publier** :
   - Cliquer sur "Examiner la release"
   - Vérifier toutes les informations
   - Cliquer sur "Démarrer le déploiement vers Tests internes" (ou "Production")

---

## 🆘 Dépannage

### Erreur: "Votre appli cible actuellement le niveau d'API 34. Elle doit cibler au minimum le niveau d'API 35"

**Problème :** Google Play exige maintenant API 35 (Android 15) minimum depuis août 2024.

**Solution :**
1. ✅ **Déjà corrigé** dans `apps/mobile/app.json` :
   ```json
   {
     "expo": {
       "android": {
         "compileSdkVersion": 35,
         "targetSdkVersion": 35
       }
     }
   }
   ```
2. **Rebuilder l'app avec EAS** :
   ```bash
   cd apps/mobile
   eas build --platform android --profile production
   ```
3. **Uploader le nouveau .aab** sur Google Play Console

**Note :** Expo SDK 50 supporte API 35. Si vous avez des erreurs de build, vérifier que vous utilisez bien Expo SDK 50.

### Avertissement: "Aucun fichier de désobscurcissement n'est associé"

**Problème :** Google Play recommande d'uploader un fichier de mapping ProGuard/R8 pour faciliter le débogage des crashes.

**Solution (optionnel mais recommandé) :**

**Option 1 : Ignorer pour l'instant (recommandé pour la première release)**
- ✅ Cet avertissement **n'empêche pas la publication**
- Vous pouvez publier sans fichier de mapping
- Vous pourrez l'ajouter plus tard si nécessaire

**Option 2 : Activer R8/ProGuard (pour les releases futures)**
1. R8 est généralement activé par défaut dans les builds de production Expo
2. Après le build EAS, le fichier de mapping peut être téléchargé depuis les artifacts du build
3. Dans Google Play Console :
   - Aller dans votre release → "App bundles"
   - Section "Fichiers de désobscurcissement"
   - Uploader le fichier `mapping.txt` (si disponible depuis EAS)

**Note :** 
- R8 réduit la taille de l'app et obfusque le code (sécurité)
- Le fichier de mapping permet de débugger les crashes en production
- **Pour l'instant, vous pouvez ignorer cet avertissement et publier** ✅

### Le build EAS échoue

- Vérifier les logs sur le dashboard EAS
- S'assurer que `versionCode` est un entier valide
- Vérifier que toutes les dépendances sont correctes
- Vérifier que `compileSdkVersion` et `targetSdkVersion` sont définis (35 minimum)

### Le .aab ne s'upload pas

- Vérifier la taille du fichier (doit être < 150 MB)
- Vérifier que c'est bien un fichier `.aab` et pas `.apk`
- Essayer de télécharger à nouveau depuis EAS

### Erreurs de signature

- EAS gère automatiquement la signature
- Si erreur, vérifier que Google Play App Signing est activé
- Vérifier dans "Configuration de l'app" → "Intégrité de l'app"

### Version Code déjà utilisé

- Vérifier toutes les versions publiées (Production, Tests internes, Tests fermés, Tests ouverts)
- Incrémenter `versionCode` dans `app.json`
- Rebuilder avec le nouveau `versionCode`

---

## 📞 Support

Si vous rencontrez d'autres erreurs :
- Consulter la documentation Google Play : https://support.google.com/googleplay/android-developer
- Vérifier les logs dans Google Play Console
- Vérifier les logs EAS : https://expo.dev/accounts/qalamsoftware/projects/thriftshop/builds

