# 🚀 Hostinger VPS Deployment - ThriftShop.me

> **Quick Start:** See [DEPLOY.md](./DEPLOY.md) for 5-minute deployment!

## Domain Configuration

Your domain: **thriftshop.me** (Hostinger VPS)

### DNS Setup

Add these DNS records in Hostinger DNS Zone Editor:

#### For Main Website (thriftshop.me)
```
Type: A
Name: @
Value: [Your Hostinger IP or Vercel IP]
TTL: 14400
```

#### For API Subdomain (api.thriftshop.me)
```
Type: A
Name: api
Value: [Your API Server IP]
TTL: 14400
```

#### For WWW redirect
```
Type: CNAME
Name: www
Value: thriftshop.me
TTL: 14400
```

---

## Deployment Options

### Option 1: Hostinger VPS (Recommended for Full Control)

If you have a Hostinger VPS, you can deploy everything on one server:

#### 1. Connect to your VPS
```bash
ssh root@your-vps-ip
```

#### 2. Install dependencies
```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install pnpm
npm install -g pnpm

# Install Docker (for PostgreSQL & Redis)
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Nginx
sudo apt install nginx -y

# Install PM2 (process manager)
npm install -g pm2
```

#### 3. Clone and setup project
```bash
cd /var/www
git clone https://github.com/your-repo/thriftshop.git
cd thriftshop
pnpm install
```

#### 4. Start database services
```bash
docker-compose up -d postgres redis
```

#### 5. Setup environment
```bash
cp .env.example .env
nano .env
# Edit with your production values:
# DATABASE_URL="postgresql://thriftshop:your_password@localhost:5432/thriftshop"
# API_SECRET="your-secure-secret"
# NEXT_PUBLIC_APP_URL="https://thriftshop.me"
# NEXT_PUBLIC_API_URL="https://api.thriftshop.me"
```

#### 6. Build and start
```bash
pnpm db:generate
pnpm db:push
pnpm build

# Start API with PM2
pm2 start "pnpm --filter @thriftshop/api start" --name "thriftshop-api"

# Start Web with PM2
pm2 start "pnpm --filter @thriftshop/web start" --name "thriftshop-web"

# Start Scraper with PM2
pm2 start "pnpm --filter @thriftshop/scraper start" --name "thriftshop-scraper"

# Save PM2 configuration
pm2 save
pm2 startup
```

#### 7. Configure Nginx
```bash
sudo nano /etc/nginx/sites-available/thriftshop.me
```

```nginx
# Main website - thriftshop.me
server {
    listen 80;
    server_name thriftshop.me www.thriftshop.me;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# API - api.thriftshop.me
server {
    listen 80;
    server_name api.thriftshop.me;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/thriftshop.me /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 8. Setup SSL (Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d thriftshop.me -d www.thriftshop.me -d api.thriftshop.me
```

---

### Option 2: Hostinger Web Hosting + External Services

If you have standard Hostinger web hosting:

#### Website: Deploy to Vercel (free)
1. Push code to GitHub
2. Connect to Vercel: https://vercel.com
3. Import `apps/web` folder
4. Add environment variables
5. In Hostinger, point domain to Vercel:
   - Add CNAME record pointing to `cname.vercel-dns.com`

#### API: Deploy to Railway (or Render)
1. Create account at https://railway.app
2. Connect GitHub repo
3. Deploy `packages/api`
4. Get your Railway URL
5. In Hostinger, add A record for `api.thriftshop.me` pointing to Railway

#### Database: Use Railway PostgreSQL
- Railway provides free PostgreSQL
- Or use Supabase (free tier)

---

## Environment Variables for Production

Create these in your hosting platform:

```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/thriftshop"

# API
API_PORT=3001
API_SECRET="generate-a-secure-secret-here"
NODE_ENV="production"

# URLs
NEXT_PUBLIC_APP_URL="https://thriftshop.me"
NEXT_PUBLIC_API_URL="https://api.thriftshop.me"

# Redis (optional but recommended)
REDIS_URL="redis://localhost:6379"

# Optional: API Keys for scrapers
YOUTUBE_API_KEY=""
DEEPL_API_KEY=""
```

---

## Quick Deployment Checklist

- [ ] DNS configured in Hostinger
- [ ] SSL certificate installed
- [ ] Database running (PostgreSQL)
- [ ] Environment variables set
- [ ] API server running
- [ ] Web app running
- [ ] Scraper service running
- [ ] Test extension with production API

---

## Monitoring

### PM2 Dashboard
```bash
pm2 monit
pm2 logs
pm2 status
```

### Check services
```bash
# Check if services are running
curl https://thriftshop.me/health
curl https://api.thriftshop.me/health
```

---

## Troubleshooting

### API not accessible
```bash
# Check if API is running
pm2 status
# Check logs
pm2 logs thriftshop-api
# Check nginx
sudo nginx -t
sudo tail -f /var/log/nginx/error.log
```

### Database connection issues
```bash
# Check PostgreSQL
docker ps
docker logs thriftshop-db
```

### SSL issues
```bash
# Renew certificate
sudo certbot renew
```

---

## Support

- Hostinger Support: https://support.hostinger.com
- ThriftShop GitHub: [Your repo URL]

