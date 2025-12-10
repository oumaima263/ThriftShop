# 🔧 Fix: Jest Cache Directory Error

## ❌ Problème

Jest échoue avec l'erreur :
```
Error: ENOENT: no such file or directory, open 'C:\Users\Mekouar Ayoub\AppData\Local\Temp\jest\haste-map-...'
```

**Causes possibles** :
1. Le dossier temporaire système n'existe pas ou n'est pas accessible
2. Le chemin contient des espaces (ex: "Mekouar Ayoub") et Jest a des problèmes avec ça
3. Permissions insuffisantes pour créer des fichiers dans le dossier temporaire

---

## ✅ Solution Appliquée

### 1. Configuration Jest mise à jour

Le fichier `apps/mobile/jest.config.js` a été modifié pour utiliser un cache local dans le projet :

```javascript
module.exports = {
  // ... autres configs ...
  
  // Fix: Use project-local cache directory
  cacheDirectory: '<rootDir>/.jest-cache',
  clearMocks: true,
  haste: {
    enableSymlinks: false,
  },
};
```

### 2. Dossier de cache créé

Le dossier `.jest-cache/` a été créé dans `apps/mobile/` pour stocker le cache Jest localement.

### 3. .gitignore mis à jour

Le dossier `.jest-cache/` a été ajouté au `.gitignore` pour éviter de commiter le cache.

---

## 🎯 Avantages de cette Solution

1. ✅ **Pas de dépendance au dossier temporaire système** : Le cache est dans le projet
2. ✅ **Pas de problème avec les espaces dans les chemins** : Le chemin est relatif au projet
3. ✅ **Meilleure performance** : Le cache persiste entre les sessions
4. ✅ **Facile à nettoyer** : Supprimer `.jest-cache/` pour réinitialiser le cache

---

## 🧹 Nettoyage du Cache

Si vous rencontrez des problèmes avec Jest, vous pouvez nettoyer le cache :

```powershell
# Supprimer le cache Jest
Remove-Item -Recurse -Force apps/mobile/.jest-cache

# Ou depuis la racine
Remove-Item -Recurse -Force apps/mobile/.jest-cache
```

---

## 📝 Notes

- Le cache Jest est maintenant stocké localement dans le projet
- Le dossier `.jest-cache/` est ignoré par Git (dans `.gitignore`)
- Cette solution fonctionne sur tous les systèmes (Windows, Mac, Linux)

---

## 🔗 Références

- [Jest Configuration - cacheDirectory](https://jestjs.io/docs/configuration#cachedirectory-string)
- [Jest Haste Map](https://jestjs.io/docs/configuration#hastemap-object)

