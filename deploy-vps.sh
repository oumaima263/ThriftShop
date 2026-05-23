#!/bin/bash

# ============================================
# DealDrop VPS Deployment Script
# VPS: 72.60.132.58
# User: oumaima
# ============================================

set -e

echo "🚀 DealDrop VPS Deployment Script"
echo "================================"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
APP_DIR="/opt/oumaima/app"
REPO_URL="https://github.com/Mekouar-Ayoub/DealDrop.git"

echo -e "${YELLOW}Step 1: Creating deployment directory...${NC}"
sudo mkdir -p $APP_DIR
cd $APP_DIR

echo -e "${YELLOW}Step 2: Cloning repository...${NC}"
if [ -d ".git" ]; then
    echo "Repository already exists, pulling latest changes..."
    git pull origin main
else
    echo "Cloning repository..."
    git clone $REPO_URL .
fi

echo -e "${YELLOW}Step 3: Verifying Docker is installed...${NC}"
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Docker is not installed. Installing Docker...${NC}"
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    rm get-docker.sh
    sudo usermod -aG docker $USER
fi
docker --version

echo -e "${YELLOW}Step 4: Verifying Docker Compose is available...${NC}"
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo -e "${RED}Docker Compose is not installed. Installing...${NC}"
    sudo apt update
    sudo apt install -y docker-compose
fi
docker compose version || docker-compose --version

echo -e "${YELLOW}Step 5: Stopping existing containers...${NC}"
docker compose down || docker-compose down || true

echo -e "${YELLOW}Step 6: Building and starting containers...${NC}"
docker compose up -d --build || docker-compose up -d --build

echo -e "${YELLOW}Step 7: Waiting for PostgreSQL to be ready...${NC}"
sleep 15

echo -e "${YELLOW}Step 8: Running database migrations...${NC}"
docker compose exec -T api npx prisma migrate deploy || docker-compose exec -T api npx prisma migrate deploy || echo "Migration command not found, skipping..."

echo -e "${YELLOW}Step 9: Checking container status...${NC}"
docker compose ps || docker-compose ps

echo -e "${YELLOW}Step 10: Checking container logs...${NC}"
docker compose logs --tail=20 || docker-compose logs --tail=20

echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}🎉 Deployment Complete!${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo "Application URL: http://72.60.132.58:8095"
echo "Frontend (direct): http://72.60.132.58:3100"
echo "API (direct): http://72.60.132.58:3101"
echo ""
echo "Useful commands:"
echo "  docker compose logs -f web        - View web logs"
echo "  docker compose logs -f api        - View API logs"
echo "  docker compose ps                 - Check container status"
echo "  docker compose restart web         - Restart web container"
echo ""
