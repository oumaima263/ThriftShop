# ThriftShop - Build iOS App for App Store
# Run from project root: .\scripts\build-ios.ps1
# Note: Requires Apple Developer account ($99/year)

Write-Host "🎫 Building ThriftShop iOS App..." -ForegroundColor Cyan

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

# Build iOS
Write-Host "🔨 Building iOS App..." -ForegroundColor Yellow
Write-Host "This may take 15-30 minutes..." -ForegroundColor Gray
Write-Host ""
Write-Host "⚠️  You'll need:" -ForegroundColor Yellow
Write-Host "   - Apple Developer account ($99/year)" -ForegroundColor White
Write-Host "   - App Store Connect app entry" -ForegroundColor White
Write-Host ""

eas build --platform ios --profile production

Set-Location ../..

Write-Host ""
Write-Host "✅ Build submitted to EAS!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Wait for build to complete (check https://expo.dev)" -ForegroundColor White
Write-Host "2. Auto-submit to App Store with: eas submit --platform ios" -ForegroundColor White
Write-Host "3. Or manually download IPA and upload via Transporter app" -ForegroundColor White
Write-Host "4. Fill in App Store listing at https://appstoreconnect.apple.com" -ForegroundColor White
Write-Host "5. Submit for review" -ForegroundColor White

























