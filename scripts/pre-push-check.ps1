# Pre-push verification script (PowerShell)
# Run this before every push to prevent CI/CD failures
# ⚠️ CRITICAL: This script prevents costly CI/CD failures

$ErrorActionPreference = "Stop"
$errors = 0

Write-Host "🔍 Running pre-push checks..." -ForegroundColor Cyan
Write-Host "⚠️  CI/CD failures cost money - this script prevents them!" -ForegroundColor Yellow
Write-Host ""

# 1. Check pnpm-lock.yaml is up to date
Write-Host "📦 [1/6] Checking pnpm-lock.yaml..." -ForegroundColor Yellow
Write-Host "  → Running: pnpm install --frozen-lockfile (dry run check)..." -ForegroundColor Gray
try {
    # Use --frozen-lockfile to check if lockfile is in sync
    # This will fail if lockfile is out of date
    $lockfileCheck = pnpm install --frozen-lockfile 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ ERROR: pnpm-lock.yaml is out of date!" -ForegroundColor Red
        Write-Host "   The lockfile does not match package.json files" -ForegroundColor Red
        Write-Host "   Solution: Run 'pnpm install' to update the lockfile" -ForegroundColor Yellow
        Write-Host "   Then commit the updated pnpm-lock.yaml" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "   Error details:" -ForegroundColor Yellow
        Write-Host $lockfileCheck -ForegroundColor Red
        $errors++
    } else {
        Write-Host "✅ pnpm-lock.yaml is up to date" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ ERROR: Failed to check pnpm-lock.yaml" -ForegroundColor Red
    Write-Host "   Error: $_" -ForegroundColor Red
    Write-Host "   Run: pnpm install" -ForegroundColor Yellow
    $errors++
}
Write-Host ""

# 2. Check TypeScript compilation in scraper
Write-Host "🔷 [2/6] Checking scraper TypeScript errors..." -ForegroundColor Yellow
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
Write-Host ""

# 3. Check TypeScript compilation in API
Write-Host "🔷 [3/6] Checking API TypeScript errors..." -ForegroundColor Yellow
Push-Location packages/api
try {
    pnpm tsc --noEmit 2>&1 | Out-Null
    Write-Host "✅ API TypeScript OK" -ForegroundColor Green
} catch {
    Write-Host "❌ ERROR: TypeScript errors in API" -ForegroundColor Red
    Write-Host "   Run: cd packages/api; pnpm tsc --noEmit" -ForegroundColor Yellow
    $errors++
}
Pop-Location
Write-Host ""

# 4. Check linting
Write-Host "🔍 [4/6] Checking linting..." -ForegroundColor Yellow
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
Write-Host ""

# 5. Check ALL critical builds
Write-Host "🔨 [5/6] Checking critical builds..." -ForegroundColor Yellow
$buildErrors = 0

# Build shared first (dependency for others)
Write-Host "  → Building @dealdrop/shared..." -ForegroundColor Gray
Push-Location packages/shared
try {
    pnpm build 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ ERROR: @dealdrop/shared build failed" -ForegroundColor Red
        $buildErrors++
    } else {
        Write-Host "  ✅ @dealdrop/shared" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ ERROR: @dealdrop/shared build failed" -ForegroundColor Red
    $buildErrors++
}
Pop-Location

# Build database
Write-Host "  → Building @dealdrop/database..." -ForegroundColor Gray
Push-Location packages/database
try {
    pnpm build 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ ERROR: @dealdrop/database build failed" -ForegroundColor Red
        $buildErrors++
    } else {
        Write-Host "  ✅ @dealdrop/database" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ ERROR: @dealdrop/database build failed" -ForegroundColor Red
    $buildErrors++
}
Pop-Location

# Build API
Write-Host "  → Building @dealdrop/api..." -ForegroundColor Gray
Push-Location packages/api
try {
    pnpm build 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ ERROR: @dealdrop/api build failed" -ForegroundColor Red
        $buildErrors++
    } else {
        Write-Host "  ✅ @dealdrop/api" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ ERROR: @dealdrop/api build failed" -ForegroundColor Red
    $buildErrors++
}
Pop-Location

# Build scraper
Write-Host "  → Building @dealdrop/scraper..." -ForegroundColor Gray
Push-Location packages/scraper
try {
    pnpm build 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ ERROR: @dealdrop/scraper build failed" -ForegroundColor Red
        $buildErrors++
    } else {
        Write-Host "  ✅ @dealdrop/scraper" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ ERROR: @dealdrop/scraper build failed" -ForegroundColor Red
    $buildErrors++
}
Pop-Location

# Build extension
Write-Host "  → Building @dealdrop/extension..." -ForegroundColor Gray
Push-Location apps/extension
try {
    pnpm build 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ ERROR: @dealdrop/extension build failed" -ForegroundColor Red
        $buildErrors++
    } else {
        Write-Host "  ✅ @dealdrop/extension" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ ERROR: @dealdrop/extension build failed" -ForegroundColor Red
    $buildErrors++
}
Pop-Location

if ($buildErrors -eq 0) {
    Write-Host "✅ All critical builds passed" -ForegroundColor Green
} else {
    $errors += $buildErrors
}
Write-Host ""

# 6. Quick turbo build test (final verification)
Write-Host "🚀 [6/6] Final turbo build verification..." -ForegroundColor Yellow
try {
    $turboOutput = pnpm turbo run build --filter @dealdrop/api --filter @dealdrop/scraper --filter @dealdrop/extension 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ ERROR: Turbo build verification failed" -ForegroundColor Red
        Write-Host $turboOutput -ForegroundColor Yellow
        $errors++
    } else {
        Write-Host "✅ Turbo build verification passed" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ ERROR: Turbo build verification failed" -ForegroundColor Red
    $errors++
}
Write-Host ""

# Summary
Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
if ($errors -eq 0) {
    Write-Host "✅ All checks passed! Safe to push." -ForegroundColor Green
    Write-Host "💰 You saved money by catching errors locally!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Found $errors error(s). Please fix before pushing." -ForegroundColor Red
    Write-Host "💰 Fixing now saves CI/CD costs!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Run the script again after fixing:" -ForegroundColor Yellow
    Write-Host "  .\scripts\pre-push-check.ps1" -ForegroundColor White
    exit 1
}
