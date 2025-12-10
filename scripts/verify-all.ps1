# Script de vérification complète avant push
# Vérifie: Extension Chrome, Android, Web, Packages

$ErrorActionPreference = "Continue"
$errors = 0
$warnings = 0

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🔍 VÉRIFICATION COMPLÈTE AVANT PUSH" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# ============================================
# 0. VÉRIFICATION PNPM-LOCK.YAML (CRITIQUE)
# ============================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Red
Write-Host "🔒 [0/7] Vérification pnpm-lock.yaml (CRITIQUE)" -ForegroundColor Red
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Red

Write-Host "  → Vérification de la synchronisation du lockfile..." -ForegroundColor Gray
try {
    $lockfileCheck = pnpm install --frozen-lockfile 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ ERREUR CRITIQUE: pnpm-lock.yaml n'est pas à jour !" -ForegroundColor Red
        Write-Host "     Le lockfile ne correspond pas aux package.json" -ForegroundColor Red
        Write-Host "     Solution: Exécutez 'pnpm install' puis commitez le lockfile" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "     Détails de l'erreur:" -ForegroundColor Yellow
        Write-Host $lockfileCheck -ForegroundColor Red
        $errors++
    } else {
        Write-Host "  ✅ pnpm-lock.yaml est à jour" -ForegroundColor Green
    }
} catch {
    Write-Host "  ❌ ERREUR: Impossible de vérifier pnpm-lock.yaml" -ForegroundColor Red
    Write-Host "     Erreur: $_" -ForegroundColor Red
    $errors++
}
Write-Host ""

# ============================================
# 1. EXTENSION CHROME
# ============================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "📦 [1/7] Vérification Extension Chrome" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow

Push-Location apps/extension
try {
    Write-Host "  → Build production..." -ForegroundColor Gray
    $buildOutput = pnpm build:prod 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ Build échoué" -ForegroundColor Red
        $errors++
    } else {
        Write-Host "  ✅ Build réussi" -ForegroundColor Green
    }
    
    Write-Host "  → Vérification des fichiers..." -ForegroundColor Gray
    $verifyOutput = pnpm verify 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ Vérification échouée" -ForegroundColor Red
        $errors++
    } else {
        Write-Host "  ✅ Tous les fichiers présents" -ForegroundColor Green
    }
} catch {
    Write-Host "  ❌ Erreur: $_" -ForegroundColor Red
    $errors++
}
Pop-Location
Write-Host ""

# ============================================
# 2. PACKAGES PARTAGÉS
# ============================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "📚 [2/7] Vérification Packages Partagés" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow

$packages = @("shared", "database", "api", "scraper")
foreach ($pkg in $packages) {
    Write-Host "  → Building @dealdrop/$pkg..." -ForegroundColor Gray
    Push-Location "packages/$pkg"
    try {
        $buildOutput = pnpm build 2>&1 | Out-String
        if ($LASTEXITCODE -ne 0) {
            Write-Host "  ❌ @dealdrop/$pkg build échoué" -ForegroundColor Red
            $errors++
        } else {
            Write-Host "  ✅ @dealdrop/$pkg" -ForegroundColor Green
        }
    } catch {
        Write-Host "  ❌ @dealdrop/$pkg erreur: $_" -ForegroundColor Red
        $errors++
    }
    Pop-Location
}
Write-Host ""

# ============================================
# 3. TYPESCRIPT
# ============================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "🔷 [3/7] Vérification TypeScript" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow

# Scraper
Write-Host "  → packages/scraper..." -ForegroundColor Gray
Push-Location packages/scraper
try {
    $tscOutput = pnpm tsc --noEmit 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ Erreurs TypeScript dans scraper" -ForegroundColor Red
        $errors++
    } else {
        Write-Host "  ✅ scraper OK" -ForegroundColor Green
    }
} catch {
    Write-Host "  ❌ Erreur: $_" -ForegroundColor Red
    $errors++
}
Pop-Location

# API
Write-Host "  → packages/api..." -ForegroundColor Gray
Push-Location packages/api
try {
    $tscOutput = pnpm tsc --noEmit 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ Erreurs TypeScript dans api" -ForegroundColor Red
        $errors++
    } else {
        Write-Host "  ✅ api OK" -ForegroundColor Green
    }
} catch {
    Write-Host "  ❌ Erreur: $_" -ForegroundColor Red
    $errors++
}
Pop-Location
Write-Host ""

# ============================================
# 4. APPLICATION WEB
# ============================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "🌐 [4/7] Vérification Application Web" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow

Push-Location apps/web
try {
    Write-Host "  → Build Next.js..." -ForegroundColor Gray
    $buildOutput = pnpm build 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ Build web échoué" -ForegroundColor Red
        $errors++
    } else {
        Write-Host "  ✅ Build web réussi" -ForegroundColor Green
    }
} catch {
    Write-Host "  ❌ Erreur: $_" -ForegroundColor Red
    $errors++
}
Pop-Location
Write-Host ""

# ============================================
# 5. APPLICATION ANDROID
# ============================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "📱 [5/7] Vérification Application Android" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow

Push-Location apps/mobile
try {
    # Vérifier app.json
    if (Test-Path "app.json") {
        Write-Host "  ✅ app.json présent" -ForegroundColor Green
        
        # Vérifier versionCode
        $appJson = Get-Content "app.json" | ConvertFrom-Json
        $versionCode = $appJson.expo.android.versionCode
        Write-Host "  → versionCode: $versionCode" -ForegroundColor Gray
        
        if ($versionCode -lt 1) {
            Write-Host "  Warning: versionCode doit etre >= 1" -ForegroundColor Yellow
            $warnings++
        }
    } else {
        Write-Host "  ❌ app.json manquant" -ForegroundColor Red
        $errors++
    }
    
    # Vérifier package.json
    if (Test-Path "package.json") {
        Write-Host "  ✅ package.json présent" -ForegroundColor Green
    } else {
        Write-Host "  ❌ package.json manquant" -ForegroundColor Red
        $errors++
    }
    
    Write-Host "  Info: Build Android necessite EAS (non teste localement)" -ForegroundColor Cyan
} catch {
    Write-Host "  ❌ Erreur: $_" -ForegroundColor Red
    $errors++
}
Pop-Location
Write-Host ""

# ============================================
# 6. LINTING
# ============================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow
Write-Host "🔍 [6/7] Vérification Linting" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Yellow

try {
    $lintOutput = pnpm lint 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  Warning: Linting a trouve des problemes" -ForegroundColor Yellow
        $warnings++
    } else {
        Write-Host "  ✅ Linting OK" -ForegroundColor Green
    }
} catch {
        Write-Host "  Warning: Linting non disponible ou erreur" -ForegroundColor Yellow
    $warnings++
}
Write-Host ""

# ============================================
# RÉSUMÉ
# ============================================
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "📊 RÉSUMÉ DE LA VÉRIFICATION" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

if ($errors -eq 0 -and $warnings -eq 0) {
    Write-Host "✅ TOUS LES CHECKS SONT PASSÉS !" -ForegroundColor Green
    Write-Host "🚀 Prêt pour le push !" -ForegroundColor Green
    Write-Host ""
    exit 0
} else {
    if ($errors -gt 0) {
        Write-Host "❌ $errors erreur(s) trouvée(s)" -ForegroundColor Red
        Write-Host "   ATTENTION: NE PAS PUSHER AVANT DE CORRIGER !" -ForegroundColor Red
    }
    if ($warnings -gt 0) {
        Write-Host "Warning: $warnings avertissement(s)" -ForegroundColor Yellow
        Write-Host "   Verifiez mais peut etre pousse" -ForegroundColor Yellow
    }
    Write-Host ""
    if ($errors -gt 0) {
        exit 1
    } else {
        exit 0
    }
}

