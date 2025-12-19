# 🎫 ThriftShop - Where Coupons Are King!

> **Pop some tags and never miss a discount!** Automatic promo code finder & applier for Europe.

ThriftShop automatically finds and applies the best promo codes at checkout across browsers and mobile apps, so you always get the best deal without any effort.

**🌐 Website:** [thriftshop.me](https://thriftshop.me)

---

## ✨ Features

- 🔍 **Auto-detect checkout pages** - Works on 10,000+ European stores
- 🎫 **Auto-apply best code** - Tries all codes and keeps the one with most savings
- 📺 **Influencer codes** - Aggregates codes from YouTube, TikTok, Instagram
- 🌍 **24 EU languages** - Full localization for all European markets
- 💰 **Transparent affiliate model** - We never hide when we earn commission
- 📊 **Public feedback** - See real success rates from other shoppers
- 🔄 **Real-time validation** - Codes verified every minute
- 🚫 **Ad-free** - No annoying ads, ever

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 20+ 
- **pnpm** 8+ (`npm install -g pnpm`)
- **Docker** (recommended for database)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/qalam-software/thriftshop.git
cd thriftshop

# 2. Install dependencies
pnpm install

# 3. Start database with Docker
docker-compose up -d postgres redis

# 3b. If Supabase is paused, switch to local database:
# Windows: .\scripts\switch-to-local-db.ps1
# Linux/Mac: ./scripts/switch-to-local-db.sh

# 4. Configure environment variables (store links, etc.)
# See docs/ENVIRONMENT.md for the full list, then create your own .env.local

# 5. Generate Prisma client & push schema
pnpm db:generate
pnpm db:push

# 6. Start development
pnpm dev
```

---

## 🧩 Browser Extension

### Chrome / Edge / Brave Installation

1. **Build the extension:**
   ```bash
   cd apps/extension
   pnpm build
   ```

2. **Load in Chrome:**
   - Go to `chrome://extensions/`
   - Enable **"Developer mode"** (top right)
   - Click **"Load unpacked"**
   - Select `apps/extension/dist`

3. **Test it:**
   - Visit any checkout page (Amazon, Zalando, ASOS, etc.)
   - Look for the ThriftShop 🎫 icon
   - Watch it find and apply codes automatically!

### Firefox Installation

```bash
cd apps/extension
pnpm build:firefox
```
- Go to `about:debugging#/runtime/this-firefox`
- Click **"Load Temporary Add-on..."**
- Select `apps/extension/dist-firefox/manifest.json`

---

## 📱 Mobile App

### Using Expo Go (Fastest)

1. **Install Expo Go:**
   - [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - [iOS](https://apps.apple.com/app/expo-go/id982107779)

2. **Start development:**
   ```bash
   cd apps/mobile
   pnpm start
   ```

3. **Scan QR code** with your phone camera

---

## 🌐 Web App

```bash
cd apps/web
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔧 API Server

```bash
cd packages/api
pnpm dev
```

API: [http://localhost:3001](http://localhost:3001)

### Key Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/codes` | List promo codes |
| `GET /api/codes/merchant/:domain` | Codes for specific store |
| `POST /api/feedback` | Submit code feedback |
| `GET /api/affiliate/disclosure` | Transparency info |

---

## 🗄️ Database

```bash
# Start PostgreSQL + Redis
docker-compose up -d

# Open admin panel
# http://localhost:8080
# Server: postgres | User: thriftshop | Password: thriftshop_secret

# Prisma commands
pnpm db:generate  # Generate client
pnpm db:push      # Push schema
pnpm db:studio    # Open GUI
```

---

## 🌍 Supported Languages

| Code | Language | Code | Language |
|------|----------|------|----------|
| `en` | English | `it` | Italian |
| `fr` | Français | `pt` | Português |
| `de` | Deutsch | `nl` | Nederlands |
| `es` | Español | `pl` | Polski |
| + 16 more EU languages |

---

## 📁 Project Structure

```
thriftshop/
├── apps/
│   ├── web/           # Next.js website
│   ├── extension/     # Browser extension
│   └── mobile/        # React Native app
├── packages/
│   ├── api/           # Express API
│   ├── database/      # Prisma schema
│   ├── scraper/       # Code discovery service
│   └── shared/        # Shared types
├── .github/workflows/ # CI/CD
└── docker-compose.yml # Local dev stack
```

---

## 🚢 Deployment

### Hostinger (thriftshop.me)

See [HOSTINGER.md](./HOSTINGER.md) for full deployment guide.

---

## ✅ QA Checks

Before submitting to any store, run the locale sanity test for the browser
extension:

| Command | Description |
|---------|-------------|
| `pnpm check:extension-locales` | Ensures every `_locales/*/messages.json` has the same keys as the base English translation (Chrome/Safari requirement) |
| `pnpm check:mobile-assets` | Verifies all Expo icons/splash files exist and that the Safari extension icons referenced in the manifest are present |

### Quick Deploy

```bash
# Website → Vercel
cd apps/web && vercel

# API → Railway
railway up

# Extension → Chrome Web Store
pnpm --filter @thriftshop/extension build:prod
# Upload dist/ folder to Chrome Developer Dashboard
```

---

## 💰 Transparency

**How ThriftShop Makes Money:**

- Some codes are affiliate links - clearly marked with 🤝
- Most codes are NOT affiliate - shared purely because they save you money
- Your price is NEVER affected by our commissions
- We rank codes by quality, NOT by how much we earn
- All user feedback is public

Read more: [thriftshop.me/transparency](https://thriftshop.me/transparency)

---

## 🔧 Troubleshooting

### Supabase Database Paused

Si Supabase est en pause (projets gratuits inactifs), vous avez plusieurs options :

**Option 1 : Réactiver Supabase (Production)**
1. Aller sur https://supabase.com/dashboard
2. Sélectionner votre projet
3. Cliquer sur "Restore" / "Resume"
4. Attendre 2-5 minutes

**Option 2 : Utiliser Docker Local (Développement)**
```bash
# Windows
.\scripts\switch-to-local-db.ps1

# Linux/Mac
./scripts/switch-to-local-db.sh
```

Voir le guide complet : [docs/SUPABASE_PAUSED.md](./docs/SUPABASE_PAUSED.md)

### Database Connection Issues

```bash
# Check if Docker is running
docker ps

# Check database logs
docker logs thriftshop-db

# Test connection
cd packages/database
pnpm db:check
```

---

## 🤝 Contributing

1. Fork the repo
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing`)
5. Open Pull Request

---

## 📄 License

MIT License - see [LICENSE](LICENSE)

---

## 🏢 About

Built with ❤️ by **Qalam Software**

**ThriftShop** - Where Coupons Are King! 🎫

[Website](https://thriftshop.me) • [Support](mailto:support@thriftshop.me)
