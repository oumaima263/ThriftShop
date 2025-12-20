# ThriftShop - Build Chrome Extension for Publishing
# Run from project root: .\scripts\build-extension.ps1

Write-Host "🎫 Building ThriftShop Chrome Extension..." -ForegroundColor Cyan

# Navigate to extension directory
Set-Location apps/extension

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    pnpm install
}

# Build production version
Write-Host "🔨 Building production version..." -ForegroundColor Yellow
pnpm build:prod

# Create dist folder if it doesn't exist
if (-not (Test-Path "dist")) {
    Write-Host "❌ Build failed - dist folder not found" -ForegroundColor Red
    exit 1
}

# Create ZIP for Chrome Web Store
Write-Host "📦 Creating ZIP file..." -ForegroundColor Yellow
Set-Location dist

$zipPath = "../thriftshop-chrome-extension.zip"
if (Test-Path $zipPath) {
    Remove-Item $zipPath
}

Compress-Archive -Path * -DestinationPath $zipPath

Set-Location ../..

Write-Host ""
Write-Host "✅ Build complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📁 Extension ZIP: apps/extension/thriftshop-chrome-extension.zip" -ForegroundColor White
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Go to https://chrome.google.com/webstore/devconsole" -ForegroundColor White
Write-Host "2. Click 'New Item'" -ForegroundColor White
Write-Host "3. Upload the ZIP file" -ForegroundColor White
Write-Host "4. Fill in store listing details" -ForegroundColor White
Write-Host "5. Submit for review" -ForegroundColor White

























