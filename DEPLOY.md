# 🚀 ThriftShop Hostinger Deployment

## ✅ Option A – CI/CD via GitHub Actions (recommandé)

1. **Définis les secrets GitHub (Repository → Settings → Secrets → Actions)**  
   | Secret | Description |
   |--------|-------------|
   | `HOSTINGER_HOST` | IP ou domaine du VPS |
   | `HOSTINGER_USER` | Utilisateur SSH (ex: `deploy`) |
   | `HOSTINGER_REMOTE_PATH` | Dossier de déploiement (ex: `/var/www/thriftshop`) |
   | `HOSTINGER_SSH_KEY` | Clé privée SSH (format OpenSSH) |
   | `NEXT_PUBLIC_CHROME_WEBSTORE_URL` | URL Chrome Web Store |
   | `NEXT_PUBLIC_EDGE_ADDON_URL` | URL Microsoft Edge |
   | `NEXT_PUBLIC_FIREFOX_ADDON_URL` | URL Firefox Add-on |
   | `NEXT_PUBLIC_SAFARI_EXTENSION_URL` | URL Safari Extension |
   | `NEXT_PUBLIC_IOS_APP_URL` | App Store link |
   | `NEXT_PUBLIC_ANDROID_APP_URL` | Google Play link |

2. **Push sur `main` ou déclenche `workflow_dispatch`**  
   Le workflow `.github/workflows/deploy.yml` va :
   - Installer les dépendances (`pnpm install`)
   - Builder tout (`pnpm turbo run build`)
   - Lancer les QA (`pnpm check:extension-locales`, `pnpm check:mobile-assets`)
   - Synchroniser les fichiers vers Hostinger via `rsync`
   - Relancer PM2 + Nginx

3. **Suivre le déploiement**  
   - Onglet “Actions” sur GitHub → workflow “Deploy to Hostinger”  
   - Logs détaillés (build + rsync + ssh)

> Garde `deploy.sh` comme solution fallback manuelle.  

---

## Option B – Quick Deploy Manuel (5 minutes)

### Step 1: SSH into your Hostinger VPS

```bash
ssh root@YOUR_VPS_IP
```

### Step 2: Clone and Deploy

```bash
# Clone repo
cd /var/www
git clone https://github.com/YOUR_USERNAME/thriftshop.git
cd thriftshop

# Make deploy script executable
chmod +x deploy.sh

# Edit the script to add your repo URL and email
nano deploy.sh

# Run deployment
./deploy.sh
```

### Step 3: Configure Environment

```bash
nano .env
```

Add these values:
```env
DATABASE_URL="postgresql://thriftshop:YOUR_SECURE_PASSWORD@localhost:5432/thriftshop"
REDIS_URL="redis://localhost:6379"
API_PORT=3001
API_SECRET="YOUR_RANDOM_SECRET_STRING"
NODE_ENV="production"
NEXT_PUBLIC_APP_URL="https://thriftshop.me"
NEXT_PUBLIC_API_URL="https://api.thriftshop.me"
CORS_ORIGINS="https://thriftshop.me,https://www.thriftshop.me"
```

### Step 4: Point Domain (in Hostinger hPanel)

Go to **Hostinger hPanel → DNS Zone**:

| Type | Name | Value |
|------|------|-------|
| A | @ | YOUR_VPS_IP |
| A | www | YOUR_VPS_IP |
| A | api | YOUR_VPS_IP |

### Step 5: Get SSL Certificate

```bash
certbot --nginx -d thriftshop.me -d www.thriftshop.me -d api.thriftshop.me
```

---

## ✅ Verify Deployment

```bash
# Check services
pm2 status

# Check website
curl https://thriftshop.me

# Check API  
curl https://api.thriftshop.me/health
```

---

## 🔧 Useful Commands

```bash
# View logs
pm2 logs

# Restart all services
pm2 restart all

# Update code
cd /var/www/thriftshop
git pull
pnpm install
pnpm build
pm2 restart all

# Check Nginx
nginx -t
systemctl status nginx

# Check database
docker ps
docker logs thriftshop-db
```

---

## 📁 Files Created

```
thriftshop/
├── deploy.sh           # Auto-deploy script
├── nginx.conf          # Nginx configuration
├── ecosystem.config.js # PM2 configuration
├── docker-compose.yml  # Database services
└── .htaccess          # Apache fallback (if needed)
```

---

## 🎫 You're Done!

Your ThriftShop is now live at:
- **Website:** https://thriftshop.me
- **API:** https://api.thriftshop.me

Next steps:
1. Build the browser extension: `cd apps/extension && pnpm build`
2. Upload to Chrome Web Store
3. Start adding promo codes!


