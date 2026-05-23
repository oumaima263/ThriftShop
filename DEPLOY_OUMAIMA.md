# Instructions de Déploiement — Oumaima (ThriftShop)

**VPS** : `72.60.132.58` | **Port** : `8095` | **Stack** : Node.js 20 + Next.js + Docker

---

## Tes accès

|                      | Valeur                      |
| -------------------- | --------------------------- |
| **SSH**              | `ssh oumaima@72.60.132.58`  |
| **Mot de passe SSH** | `Oumaima_IMIE2026!`         |
| **Dossier**          | `/opt/oumaima/app`          |
| **URL**              | `http://72.60.132.58:8095`  |

---

## Architecture du projet

Le projet ThriftShop est un **monorepo** avec :

```
thriftshop/
├── apps/
│   ├── web/        ← Next.js (frontend, port 3100)
│   └── api/        ← API Node.js (port 3101)
├── packages/       ← Librairies partagées
├── docker-compose.yml
└── .env
```

Tout tourne via **Docker Compose**. Tu n'as pas besoin d'installer Node.js manuellement.

---

## 1. Compresser et envoyer ton projet

```powershell
# Sur ton PC (PowerShell Windows)
cd C:\chemin\vers\dossier-parent
tar -czf projet.tar.gz --exclude=node_modules --exclude=.next --exclude=.git nom-de-ton-dossier

# Envoyer sur le serveur
scp projet.tar.gz oumaima@72.60.132.58:/opt/oumaima/
```

## 2. Décompresser sur le serveur

```bash
ssh oumaima@72.60.132.58

cd /opt/oumaima
tar -xzf projet.tar.gz
mv nom-de-ton-dossier app
rm projet.tar.gz
```

## 3. Configurer le `.env`

```bash
cd /opt/oumaima/app
cp .env.example .env 2>/dev/null || cp .env .env.bak
nano .env
```

**Valeurs à mettre dans ton `.env` :**

```dotenv
# Base de données PostgreSQL (container Docker)
DATABASE_URL="postgresql://oumaima:Oumaima_DB2026!@postgres:5432/db_oumaima"

# Ports (NE PAS changer — configurés pour éviter les conflits)
WEB_PORT=3100
API_PORT=3101
DB_PORT=5435

# Credentials PostgreSQL
POSTGRES_USER=oumaima
POSTGRES_PASSWORD=Oumaima_DB2026!
POSTGRES_DB=db_oumaima

# App
APP_ENV=production
NODE_ENV=production
```

> ⚠️ Les noms de variables peuvent différer selon ton projet. Adapte selon ton `.env.example`.

## 4. Adapter le `docker-compose.yml`

Tu dois changer les ports dans ton `docker-compose.yml` pour éviter les conflits avec les autres projets du serveur.

```bash
nano /opt/oumaima/app/docker-compose.yml
```

Modifie les ports exposés comme ceci :

```yaml
services:
  web:
    ports:
      - "3100:3000"   # 3100 à l'extérieur → 3000 dans le container

  api:
    ports:
      - "3101:3001"   # 3101 à l'extérieur → 3001 dans le container

  postgres:
    ports:
      - "127.0.0.1:5435:5432"   # accès local uniquement
```

> 💡 Le port `3100` est celui que Nginx utilise pour servir ton app sur `http://72.60.132.58:8095`.

## 5. Build et lancement

```bash
cd /opt/oumaima/app

# Build et lancement de tous les containers
docker compose up -d --build

# Vérifier que tout tourne
docker compose ps
```

## 6. Migrations de base de données

```bash
# Attendre que PostgreSQL soit prêt (10 secondes)
sleep 10

# Lancer les migrations (adapter la commande selon ton projet)
docker compose exec api npm run db:migrate
# ou
docker compose exec web npm run db:push
```

## 7. Tester

```bash
# Depuis le serveur
curl -I http://localhost:3100    # Next.js direct
curl -I http://localhost:8095    # Via Nginx

# Logs en cas de problème
docker compose logs -f web
docker compose logs -f api
```

Navigateur → **http://72.60.132.58:8095**

---

## Mise à jour du code

```powershell
# PC (PowerShell)
tar -czf projet.tar.gz --exclude=node_modules --exclude=.next --exclude=.git nom-de-ton-dossier
scp projet.tar.gz oumaima@72.60.132.58:/opt/oumaima/
```

```bash
# Serveur
cd /opt/oumaima
rm -rf app
tar -xzf projet.tar.gz && mv nom-de-ton-dossier app && rm projet.tar.gz

cd app
docker compose down
docker compose up -d --build
docker compose exec api npm run db:migrate
```

---

## Comment voir les logs

```bash
# Logs Next.js (frontend)
docker compose logs -f web

# Logs API
docker compose logs -f api

# Logs base de données
docker compose logs -f postgres

# Logs Nginx (erreurs proxy)
sudo tail -50 /var/log/nginx/oumaima_error.log

# Toutes les requêtes reçues
sudo tail -50 /var/log/nginx/oumaima_access.log
```

---

## Dépannage

| Problème                     | Commande                                           |
| ---------------------------- | -------------------------------------------------- |
| Voir les containers          | `docker compose ps`                                |
| Erreur dans l'app            | `docker compose logs -f web`                       |
| Erreur API                   | `docker compose logs -f api`                       |
| Erreur Nginx (502/504)       | `sudo tail -20 /var/log/nginx/oumaima_error.log`   |
| Container ne démarre pas     | `docker compose logs nom-du-service`               |
| Redémarrer un container      | `docker compose restart web`                       |
| Tout arrêter et relancer     | `docker compose down && docker compose up -d`      |
| Connexion BDD directe        | `docker compose exec postgres psql -U oumaima -d db_oumaima` |
| Test HTTP                    | `curl -I http://localhost:8095`                    |
| Port déjà utilisé ?          | `ss -tlnp | grep 3100`                            |
