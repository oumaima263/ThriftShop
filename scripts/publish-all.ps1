# ThriftShop - Build All Platforms
# Run from project root: .\scripts\publish-all.ps1

Write-Host ""
Write-Host "🎫 ================================" -ForegroundColor Cyan
Write-Host "🎫 ThriftShop - Build All Platforms" -ForegroundColor Cyan
Write-Host "🎫 ================================" -ForegroundColor Cyan
Write-Host ""

# Build Chrome Extension
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "🌐 Step 1: Chrome Extension" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
& "$PSScriptRoot\build-extension.ps1"

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "📱 Step 2: Android App" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

$buildAndroid = Read-Host "Build Android app? (y/n)"
if ($buildAndroid -eq "y") {
    & "$PSScriptRoot\build-android.ps1"
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "🍎 Step 3: iOS App" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

$buildIos = Read-Host "Build iOS app? (requires Apple Developer account) (y/n)"
if ($buildIos -eq "y") {
    & "$PSScriptRoot\build-ios.ps1"
}

Write-Host ""
Write-Host "🎉 ================================" -ForegroundColor Green
Write-Host "🎉 All builds complete!" -ForegroundColor Green
Write-Host "🎉 ================================" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Summary:" -ForegroundColor Cyan
Write-Host "   Chrome: apps/extension/thriftshop-chrome-extension.zip" -ForegroundColor White
Write-Host "   Android: Check https://expo.dev for build status" -ForegroundColor White
Write-Host "   iOS: Check https://expo.dev for build status" -ForegroundColor White
Write-Host ""
Write-Host "📖 See PUBLISH.md for store submission instructions" -ForegroundColor Gray

























