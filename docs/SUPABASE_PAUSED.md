# 🚨 Supabase Paused - Solutions

Quand Supabase est en pause (projets gratuits inactifs), voici comment continuer à travailler.

---

## 🔄 Option 1 : Réactiver Supabase (Recommandé pour Production)

1. **Aller sur https://supabase.com/dashboard**
2. **Sélectionner votre projet**
3. **Cliquer sur "Restore" ou "Resume"**
4. **Attendre quelques minutes** que la base de données redémarre
5. **Vérifier la connexion** :
   ```bash
   cd packages/database
   pnpm db:check
   ```

**Note** : Les projets Supabase gratuits se mettent en pause après 7 jours d'inactivité.

---

## 🐳 Option 2 : Utiliser Docker Local (Recommandé pour Développement)

### Démarrer la base de données locale

```bash
# Depuis la racine du projet
docker-compose up -d postgres
```

### Mettre à jour DATABASE_URL

Créer/modifier `.env.local` à la racine :

```env
DATABASE_URL="postgresql://thriftshop:thriftshop_secret@localhost:5432/thriftshop"
```

Ou dans `packages/database/.env.local` :

```env
DATABASE_URL="postgresql://thriftshop:thriftshop_secret@localhost:5432/thriftshop"
```

### Appliquer le schéma

```bash
cd packages/database
pnpm db:push
```

### Seed la base de données

```bash
pnpm db:seed:all
```

---

## 🔧 Option 3 : Migrer vers une autre base de données

### Railway (Gratuit avec limites)

1. Créer un compte sur https://railway.app
2. Créer un nouveau projet PostgreSQL
3. Copier la `DATABASE_URL` fournie
4. Mettre à jour vos variables d'environnement

### Render (Gratuit avec limites)

1. Créer un compte sur https://render.com
2. Créer une nouvelle base PostgreSQL
3. Copier la `DATABASE_URL`
4. Mettre à jour vos variables d'environnement

### Neon (Gratuit, Serverless PostgreSQL)

1. Créer un compte sur https://neon.tech
2. Créer un nouveau projet
3. Copier la `DATABASE_URL`
4. Mettre à jour vos variables d'environnement

---

## 📋 Checklist pour Réactiver Supabase

- [ ] Aller sur https://supabase.com/dashboard
- [ ] Sélectionner le projet `jcpqqhegtmrvlqtjybqo`
- [ ] Cliquer sur "Restore" / "Resume"
- [ ] Attendre 2-5 minutes
- [ ] Vérifier la connexion : `cd packages/database && pnpm db:check`
- [ ] Vérifier que les données sont toujours là : `pnpm db:check`

---

## 🚀 Pour Éviter la Pause à l'Avenir

### Option A : Plan Payant Supabase
- **Pro Plan** : $25/mois - Ne se met jamais en pause
- **Team Plan** : $599/mois - Pour équipes

### Option B : Script de Keep-Alive
Créer un script qui ping la base de données régulièrement :

```bash
# scripts/keep-alive.sh
#!/bin/bash
psql $DATABASE_URL -c "SELECT 1;" > /dev/null 2>&1
```

Ajouter un cron job pour l'exécuter tous les jours.

### Option C : Migrer vers une base permanente
- Railway, Render, ou Neon offrent des bases qui ne se mettent pas en pause
- Ou utiliser votre propre serveur PostgreSQL

---

## 🔍 Vérifier l'État de la Base de Données

```bash
# Tester la connexion
cd packages/database
pnpm db:check

# Voir les erreurs
pnpm db:check:errors

# Vérifier les doublons
pnpm db:check:duplicates
```

---

## ⚠️ Important

**Si Supabase est en pause :**
- ❌ Les applications en production ne peuvent pas se connecter
- ❌ Le scraper ne peut pas sauvegarder les codes
- ❌ L'API ne peut pas fonctionner
- ✅ Le développement local peut continuer avec Docker

**Action immédiate recommandée :**
1. Réactiver Supabase pour la production
2. Configurer Docker local pour le développement
3. Considérer une migration vers une base permanente

---

## 📞 Support

- **Supabase Support** : https://supabase.com/support
- **Documentation Supabase** : https://supabase.com/docs





