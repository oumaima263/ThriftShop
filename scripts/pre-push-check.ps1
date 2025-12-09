# Pre-push verification script (PowerShell)
# Run this before every push to prevent CI/CD failures

$ErrorActionPreference = "Stop"
$errors = 0

Write-Host "🔍 Running pre-push checks..." -ForegroundColor Cyan

# 1. Check pnpm-lock.yaml is up to date
Write-Host "📦 Checking pnpm-lock.yaml..." -ForegroundColor Yellow
try {
    pnpm install --frozen-lockfile --dry-run 2>&1 | Out-Null
    Write-Host "✅ pnpm-lock.yaml is up to date" -ForegroundColor Green
} catch {
    Write-Host "❌ ERROR: pnpm-lock.yaml is out of date" -ForegroundColor Red
    Write-Host "   Run: pnpm install" -ForegroundColor Yellow
    $errors++
}

# 2. Check TypeScript compilation in scraper
Write-Host "🔷 Checking scraper TypeScript errors..." -ForegroundColor Yellow
Push-Location packages/scraper
try {
    pnpm tsc --noEmit 2>&1 | Out-Null
    Write-Host "✅ Scraper TypeScript OK" -ForegroundColor Green
} catch {
    Write-Host "❌ ERROR: TypeScript errors in scraper" -ForegroundColor Red
    Write-Host "   Run: cd packages/scraper; pnpm tsc --noEmit" -ForegroundColor Yellow
    $errors++
}
Pop-Location

# 3. Check linting
Write-Host "🔍 Checking linting..." -ForegroundColor Yellow
try {
    $lintOutput = pnpm lint 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ ERROR: Linting failed" -ForegroundColor Red
        Write-Host $lintOutput -ForegroundColor Yellow
        $errors++
    } else {
        Write-Host "✅ Linting passed" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ ERROR: Linting check failed" -ForegroundColor Red
    $errors++
}

# 4. Check extension builds
Write-Host "📦 Checking extension build..." -ForegroundColor Yellow
Push-Location apps/extension
try {
    pnpm build 2>&1 | Out-Null
    Write-Host "✅ Extension builds successfully" -ForegroundColor Green
} catch {
    Write-Host "❌ ERROR: Extension build failed" -ForegroundColor Red
    $errors++
}
Pop-Location

# Summary
Write-Host ""
if ($errors -eq 0) {
    Write-Host "✅ All checks passed! Safe to push." -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Found $errors error(s). Please fix before pushing." -ForegroundColor Red
    exit 1
}

