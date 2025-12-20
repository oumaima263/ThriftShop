#!/bin/bash
# Switch to Local Docker Database
# Run from project root: ./scripts/switch-to-local-db.sh

echo ""
echo "🔄 Switching to Local Docker Database..."
echo ""

# Check if Docker is running
if ! docker ps > /dev/null 2>&1; then
    echo "❌ Docker is not running!"
    echo "Please start Docker and try again."
    exit 1
fi

# Start PostgreSQL container
echo "🐳 Starting PostgreSQL container..."
docker-compose up -d postgres

if [ $? -ne 0 ]; then
    echo "❌ Failed to start PostgreSQL container!"
    exit 1
fi

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

# Test connection
echo "🔍 Testing database connection..."
docker exec thriftshop-db pg_isready -U thriftshop > /dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "⚠️  Database might not be ready yet. Waiting a bit more..."
    sleep 5
fi

# Create .env.local files with local database URL
LOCAL_DB_URL="postgresql://thriftshop:thriftshop_secret@localhost:5432/thriftshop"

echo ""
echo "📝 Creating/updating .env.local files..."

# Root .env.local
cat > .env.local << EOF
DATABASE_URL="$LOCAL_DB_URL"
EOF
echo "  ✓ Updated .env.local"

# packages/database/.env.local
mkdir -p packages/database
cat > packages/database/.env.local << EOF
DATABASE_URL="$LOCAL_DB_URL"
EOF
echo "  ✓ Updated packages/database/.env.local"

# packages/scraper/.env.local
mkdir -p packages/scraper
cat > packages/scraper/.env.local << EOF
DATABASE_URL="$LOCAL_DB_URL"
EOF
echo "  ✓ Updated packages/scraper/.env.local"

echo ""
echo "✅ Switched to local database!"
echo ""
echo "Next steps:"
echo "1. Apply database schema:"
echo "   cd packages/database"
echo "   pnpm db:push"
echo ""
echo "2. Seed the database:"
echo "   pnpm db:seed:all"
echo ""
echo "3. Verify everything works:"
echo "   pnpm db:check"
echo ""
echo "📊 Database GUI available at: http://localhost:8080"
echo "   Server: postgres"
echo "   Username: thriftshop"
echo "   Password: thriftshop_secret"
echo "   Database: thriftshop"
echo ""





