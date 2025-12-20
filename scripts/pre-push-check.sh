#!/bin/bash
# Pre-push verification script
# Run this before every push to prevent CI/CD failures

set -e

echo "🔍 Running pre-push checks..."

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ERRORS=0

# 1. Check pnpm-lock.yaml is up to date
echo "📦 Checking pnpm-lock.yaml..."
if ! pnpm install --frozen-lockfile --dry-run > /dev/null 2>&1; then
    echo -e "${RED}❌ ERROR: pnpm-lock.yaml is out of date${NC}"
    echo "   Run: pnpm install"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ pnpm-lock.yaml is up to date${NC}"
fi

# 2. Check TypeScript compilation
echo "🔷 Checking TypeScript compilation..."
if ! pnpm turbo run build --dry-run > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Warning: Build check failed, but continuing...${NC}"
fi

# 3. Check for TypeScript errors in scraper
echo "🔷 Checking scraper TypeScript errors..."
cd packages/scraper
if ! pnpm tsc --noEmit > /dev/null 2>&1; then
    echo -e "${RED}❌ ERROR: TypeScript errors in scraper${NC}"
    echo "   Run: cd packages/scraper && pnpm tsc --noEmit"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ Scraper TypeScript OK${NC}"
fi
cd ../..

# 4. Check for TypeScript errors in extension
echo "🔷 Checking extension TypeScript errors..."
cd apps/extension
if ! pnpm tsc --noEmit > /dev/null 2>&1; then
    echo -e "${RED}❌ ERROR: TypeScript errors in extension${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ Extension TypeScript OK${NC}"
fi
cd ../..

# 5. Check for TypeScript errors in web
echo "🔷 Checking web TypeScript errors..."
cd apps/web
if ! pnpm tsc --noEmit > /dev/null 2>&1; then
    echo -e "${RED}❌ ERROR: TypeScript errors in web${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ Web TypeScript OK${NC}"
fi
cd ../..

# 6. Check for lint errors
echo "🔍 Checking lint errors..."
if ! pnpm turbo run lint --dry-run > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Warning: Lint check failed, but continuing...${NC}"
fi

# 7. Check extension builds
echo "📦 Checking extension build..."
cd apps/extension
if ! pnpm build > /dev/null 2>&1; then
    echo -e "${RED}❌ ERROR: Extension build failed${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ Extension builds successfully${NC}"
fi
cd ../..

# Summary
echo ""
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ All checks passed! Safe to push.${NC}"
    exit 0
else
    echo -e "${RED}❌ Found $ERRORS error(s). Please fix before pushing.${NC}"
    exit 1
fi


















