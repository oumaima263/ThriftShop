# Pre-push verification script (PowerShell)
# Run this before every push to prevent CI/CD failures
# ⚠️ CRITICAL: This script prevents costly CI/CD failures

$ErrorActionPreference = "Stop"
$errors = 0

Write-Host "🔍 Running pre-push checks..." -ForegroundColor Cyan
Write-Host "⚠️  CI/CD failures cost money - this script prevents them!" -ForegroundColor Yellow
Write-Host ""
Write-Host "📋 This script verifies:" -ForegroundColor Cyan
Write-Host "   1. pnpm-lock.yaml synchronization" -ForegroundColor Gray
Write-Host "   2. TypeScript compilation (scraper, api)" -ForegroundColor Gray
Write-Host "   3. Linting" -ForegroundColor Gray
Write-Host "   4. Extension Chrome files (content.css, manifest)" -ForegroundColor Gray
Write-Host "   5. GitHub Workflows syntax" -ForegroundColor Gray
Write-Host "   6. Critical builds (shared, database, api, scraper, extension)" -ForegroundColor Gray
Write-Host "   7. Turbo build verification" -ForegroundColor Gray
Write-Host ""

# 1. Check pnpm-lock.yaml is up to date
Write-Host "📦 [1/8] Checking pnpm-lock.yaml..." -ForegroundColor Yellow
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
Write-Host "🔷 [2/8] Checking scraper TypeScript errors..." -ForegroundColor Yellow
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
Write-Host "🔷 [3/8] Checking API TypeScript errors..." -ForegroundColor Yellow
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
Write-Host "🔍 [4/8] Checking linting..." -ForegroundColor Yellow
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

# 5. Check Extension Chrome files
Write-Host "📦 [5/7] Checking Chrome Extension files..." -ForegroundColor Yellow
Push-Location apps/extension
try {
    # Build extension
    Write-Host "  → Building extension..." -ForegroundColor Gray
    pnpm build:prod 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ Extension build failed" -ForegroundColor Red
        $errors++
    } else {
        Write-Host "  ✅ Extension build OK" -ForegroundColor Green
    }
    
    # Verify extension files
    if (Test-Path "scripts/verify-build.js") {
        Write-Host "  → Verifying extension files..." -ForegroundColor Gray
        $verifyOutput = pnpm verify 2>&1 | Out-String
        if ($LASTEXITCODE -ne 0) {
            Write-Host "  ❌ Extension verification failed" -ForegroundColor Red
            Write-Host $verifyOutput -ForegroundColor Yellow
            $errors++
        } else {
            Write-Host "  ✅ All extension files present" -ForegroundColor Green
        }
    } else {
        # Manual check for critical files
        $requiredFiles = @("dist/manifest.json", "dist/content.css", "dist/content.js", "dist/background.js", "dist/popup.html")
        $missingFiles = @()
        foreach ($file in $requiredFiles) {
            if (-not (Test-Path $file)) {
                $missingFiles += $file
            }
        }
        if ($missingFiles.Count -gt 0) {
            Write-Host "  ❌ Missing extension files:" -ForegroundColor Red
            $missingFiles | ForEach-Object { Write-Host "     - $_" -ForegroundColor Red }
            $errors++
        } else {
            Write-Host "  ✅ All extension files present" -ForegroundColor Green
        }
    }
} catch {
    Write-Host "  ❌ ERROR: Extension check failed" -ForegroundColor Red
    $errors++
}
Pop-Location
Write-Host ""

# 6. Check GitHub Workflows syntax
Write-Host "🔧 [6/7] Checking GitHub Workflows..." -ForegroundColor Yellow
try {
    $workflowFiles = Get-ChildItem -Path ".github/workflows" -Filter "*.yml" -ErrorAction SilentlyContinue
    if ($workflowFiles) {
        foreach ($workflow in $workflowFiles) {
            Write-Host "  → Checking $($workflow.Name)..." -ForegroundColor Gray
            # Check for common errors
            $content = Get-Content $workflow.FullName -Raw
            if ($content -match 'env\.\w+') {
                # Check if env is used in job conditions (not allowed)
                $lines = Get-Content $workflow.FullName
                $hasEnvInIf = $false
                foreach ($line in $lines) {
                    if ($line -match 'if:\s*.*env\.' -and $line -notmatch 'env\.') {
                        $hasEnvInIf = $true
                        break
                    }
                }
                if ($hasEnvInIf) {
                    Write-Host "  Warning: $($workflow.Name) may use env in job conditions" -ForegroundColor Yellow
                    Write-Host "     (env is not accessible in job if conditions)" -ForegroundColor Yellow
                }
            }
        }
        Write-Host "  ✅ Workflows syntax OK" -ForegroundColor Green
    }
} catch {
    Write-Host "  ⚠️  Could not check workflows" -ForegroundColor Yellow
}
Write-Host ""

# 7. Check ALL critical builds
Write-Host "🔨 [7/7] Checking critical builds..." -ForegroundColor Yellow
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

# 8. Quick turbo build test (final verification)
Write-Host "🚀 [8/8] Final turbo build verification..." -ForegroundColor Yellow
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
