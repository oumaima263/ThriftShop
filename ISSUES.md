# ThriftShop Issues

## API Fixes

### 0. `/api/categories/counts` Endpoint

- [ ] Categories section shows "Chargement..." forever
- [ ] Implement endpoint to return category counts

## UI/UX Fixes Needed

### 1. Homepage "Codes promos vérifiés" Section

- [ ] Use same card component as `/codes` page
- [ ] Current: Different card style than codes page
- [ ] Expected: Consistent card design across site

### 2. Categories Not Loading

- [ ] Fix `/api/categories/counts` endpoint
- [ ] Categories section shows "Chargement..." forever
- [ ] Check API response and frontend parsing

### 3. /codes Page Pagination & Filters

- [ ] Only showing 100 codes, no filters
- [ ] Add pagination or infinite scroll
- [ ] Add category/store filters

### 4. Hide 0 Utilisations

- [x] Fixed: Only show "💚 X utilisations" when count > 0

---

## Other Fixes

### 5. Fix missing `grid.svg` asset

- [ ] Asset not found, causing 404

### 6. Check i18n translations

- [ ] Review French translations

### 7. Homepage categories → navigate to filtered /codes

- [ ] Clicking category should filter codes page

---

## Troubleshooting

### Error: API 502 Bad Gateway

**Cause:** PM2 not running thriftshop-api
**Fix:**

```bash
ssh root@72.60.132.58 "cd /opt/thriftshop && pm2 start dist/index.js --name thriftshop-api"
```

### Error: Categories not loading

**Cause:** `/api/categories/counts` endpoint not implemented
**Status:** Still pending

### Deploy path on VPS

```
/opt/thriftshop/
├── apps/
│   └── web/.next/      # Next.js build output
├── .env
└── pm2 ecosystem
```

---

_Last updated: 2025-12-25_
