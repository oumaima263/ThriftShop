# Switch to Local Docker Database
# Run from project root: .\scripts\switch-to-local-db.ps1

Write-Host ""
Write-Host "🔄 Switching to Local Docker Database..." -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
$dockerRunning = docker ps 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker is not running!" -ForegroundColor Red
    Write-Host "Please start Docker Desktop and try again." -ForegroundColor Yellow
    exit 1
}

# Start PostgreSQL container
Write-Host "🐳 Starting PostgreSQL container..." -ForegroundColor Yellow
docker-compose up -d postgres

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to start PostgreSQL container!" -ForegroundColor Red
    exit 1
}

# Wait for database to be ready
Write-Host "⏳ Waiting for database to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Test connection
Write-Host "🔍 Testing database connection..." -ForegroundColor Yellow
$testConnection = docker exec thriftshop-db pg_isready -U thriftshop 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Database might not be ready yet. Waiting a bit more..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5
}

# Create .env.local files with local database URL
$localDbUrl = "postgresql://thriftshop:thriftshop_secret@localhost:5432/thriftshop"

Write-Host ""
Write-Host "📝 Creating/updating .env.local files..." -ForegroundColor Yellow

# Root .env.local
$rootEnv = ".env.local"
@"
DATABASE_URL="$localDbUrl"
"@ | Out-File -FilePath $rootEnv -Encoding utf8
Write-Host "  ✓ Updated $rootEnv" -ForegroundColor Green

# packages/database/.env.local
$dbEnv = "packages\database\.env.local"
$dbEnvDir = Split-Path $dbEnv -Parent
if (-not (Test-Path $dbEnvDir)) {
    New-Item -ItemType Directory -Path $dbEnvDir -Force | Out-Null
}
@"
DATABASE_URL="$localDbUrl"
"@ | Out-File -FilePath $dbEnv -Encoding utf8
Write-Host "  ✓ Updated $dbEnv" -ForegroundColor Green

# packages/scraper/.env.local
$scraperEnv = "packages\scraper\.env.local"
$scraperEnvDir = Split-Path $scraperEnv -Parent
if (-not (Test-Path $scraperEnvDir)) {
    New-Item -ItemType Directory -Path $scraperEnvDir -Force | Out-Null
}
@"
DATABASE_URL="$localDbUrl"
"@ | Out-File -FilePath $scraperEnv -Encoding utf8
Write-Host "  ✓ Updated $scraperEnv" -ForegroundColor Green

Write-Host ""
Write-Host "✅ Switched to local database!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Apply database schema:" -ForegroundColor White
Write-Host "   cd packages/database" -ForegroundColor Gray
Write-Host "   pnpm db:push" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Seed the database:" -ForegroundColor White
Write-Host "   pnpm db:seed:all" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Verify everything works:" -ForegroundColor White
Write-Host "   pnpm db:check" -ForegroundColor Gray
Write-Host ""
Write-Host "📊 Database GUI available at: http://localhost:8080" -ForegroundColor Cyan
Write-Host "   Server: postgres" -ForegroundColor Gray
Write-Host "   Username: thriftshop" -ForegroundColor Gray
Write-Host "   Password: thriftshop_secret" -ForegroundColor Gray
Write-Host "   Database: thriftshop" -ForegroundColor Gray
Write-Host ""





