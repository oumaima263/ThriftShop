#!/bin/bash

# ============================================
# ThriftShop Deployment Script for Hostinger
# Domain: thriftshop.me
# ============================================

set -e

echo "🎫 ThriftShop Deployment Script"
echo "================================"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
APP_DIR="/var/www/thriftshop"
REPO_URL="https://github.com/YOUR_USERNAME/thriftshop.git"

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Please run as root (sudo ./deploy.sh)${NC}"
    exit 1
fi

echo -e "${YELLOW}Step 1: Updating system...${NC}"
apt update && apt upgrade -y

echo -e "${YELLOW}Step 2: Installing Node.js 20...${NC}"
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt install -y nodejs
fi
node --version

echo -e "${YELLOW}Step 3: Installing pnpm...${NC}"
npm install -g pnpm
pnpm --version

echo -e "${YELLOW}Step 4: Installing PM2...${NC}"
npm install -g pm2

echo -e "${YELLOW}Step 5: Installing Docker...${NC}"
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
fi
docker --version

echo -e "${YELLOW}Step 6: Installing Docker Compose...${NC}"
apt install -y docker-compose

echo -e "${YELLOW}Step 7: Installing Nginx...${NC}"
apt install -y nginx

echo -e "${YELLOW}Step 8: Setting up application directory...${NC}"
mkdir -p $APP_DIR
cd $APP_DIR

if [ -d ".git" ]; then
    echo "Pulling latest changes..."
    git pull origin main
else
    echo "Cloning repository..."
    git clone $REPO_URL .
fi

echo -e "${YELLOW}Step 9: Installing dependencies...${NC}"
pnpm install

echo -e "${YELLOW}Step 10: Starting database services...${NC}"
docker-compose up -d postgres redis

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL..."
sleep 10

echo -e "${YELLOW}Step 11: Setting up database...${NC}"
pnpm db:generate
pnpm db:push

echo -e "${YELLOW}Step 12: Building applications...${NC}"
pnpm build

echo -e "${YELLOW}Step 13: Setting up PM2 processes...${NC}"
pm2 delete all 2>/dev/null || true

# Start API
pm2 start "pnpm --filter @thriftshop/api start" --name "thriftshop-api"

# Start Web
pm2 start "pnpm --filter @thriftshop/web start" --name "thriftshop-web"

# Start Scraper
pm2 start "pnpm --filter @thriftshop/scraper start" --name "thriftshop-scraper"

pm2 save
pm2 startup

echo -e "${YELLOW}Step 14: Configuring Nginx...${NC}"
cp nginx.conf /etc/nginx/sites-available/thriftshop.me
ln -sf /etc/nginx/sites-available/thriftshop.me /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo -e "${YELLOW}Step 15: Setting up SSL with Let's Encrypt...${NC}"
apt install -y certbot python3-certbot-nginx
certbot --nginx -d thriftshop.me -d www.thriftshop.me -d api.thriftshop.me --non-interactive --agree-tos -m your-email@example.com || true

echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}🎉 Deployment Complete!${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo "Website: https://thriftshop.me"
echo "API:     https://api.thriftshop.me"
echo ""
echo "Useful commands:"
echo "  pm2 status        - Check service status"
echo "  pm2 logs          - View logs"
echo "  pm2 restart all   - Restart services"
echo ""
echo -e "${YELLOW}Don't forget to:${NC}"
echo "1. Update .env with your production values"
echo "2. Update REPO_URL in this script"
echo "3. Change email in certbot command"

























