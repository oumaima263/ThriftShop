# ThriftShop - Build Android App for Google Play
# Run from project root: .\scripts\build-android.ps1

Write-Host "🎫 Building ThriftShop Android App..." -ForegroundColor Cyan

# Check if EAS CLI is installed
$easInstalled = Get-Command eas -ErrorAction SilentlyContinue
if (-not $easInstalled) {
    Write-Host "📦 Installing EAS CLI..." -ForegroundColor Yellow
    npm install -g eas-cli
}

# Navigate to mobile directory
Set-Location apps/mobile

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    pnpm install
}

# Check if logged in to EAS
Write-Host "🔐 Checking EAS login..." -ForegroundColor Yellow
eas whoami 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Please login to EAS:" -ForegroundColor Yellow
    eas login
}

# Build Android AAB
Write-Host "🔨 Building Android App Bundle..." -ForegroundColor Yellow
Write-Host "This may take 10-20 minutes..." -ForegroundColor Gray
eas build --platform android --profile production

Set-Location ../..

Write-Host ""
Write-Host "✅ Build submitted to EAS!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Wait for build to complete (check https://expo.dev)" -ForegroundColor White
Write-Host "2. Download the AAB file from EAS dashboard" -ForegroundColor White
Write-Host "3. Go to https://play.google.com/console" -ForegroundColor White
Write-Host "4. Create new app or update existing" -ForegroundColor White
Write-Host "5. Upload the AAB file" -ForegroundColor White
Write-Host "6. Submit for review" -ForegroundColor White
Write-Host ""
Write-Host "Or auto-submit with: eas submit --platform android" -ForegroundColor Gray

























