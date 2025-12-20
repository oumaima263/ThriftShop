# DealDrop Brand Guidelines

## 🎯 Brand Essence

**Tagline:** "Where Coupons Are King!" (alternative: "Never Miss a Deal")

**Visual Concept:** Hand triumphantly holding fanned-out coupon tickets - representing the victory of finding great deals.

## 🎨 Color Palette

### Primary Colors
| Color | Hex | Usage |
|-------|-----|-------|
| Purple (THRIFT) | `#8B5CF6` | Primary brand, headers |
| Teal (SHOP) | `#14B8A6` | Accent, CTAs |
| Gold/Mustard | `#D4A84B` | Coupons, highlights |
| Cream/Beige | `#F5E6D3` | Ticket backgrounds |

### Secondary Colors
| Color | Hex | Usage |
|-------|-----|-------|
| Deep Purple | `#6D28D9` | Dark mode primary |
| Dark Teal | `#0D9488` | Links, success |
| Warm Brown | `#78716C` | Text on tickets |
| Off-White | `#FAF5F0` | Backgrounds |

### UI Colors
| Color | Hex | Usage |
|-------|-----|-------|
| Background Dark | `#0F0F23` | Dark mode bg |
| Surface Dark | `#1A1A2E` | Cards, panels |
| Border | `#334155` | Dividers |
| Text Primary | `#E2E8F0` | Main text |
| Text Muted | `#94A3B8` | Secondary text |
| Success | `#10B981` | Verified, working |
| Warning | `#F59E0B` | Expiring soon |
| Error | `#EF4444` | Failed, expired |

## 🖼️ Logo Variations

### Primary Logo
- Hand holding fanned coupons with "DealDrop" text
- Full color version for light backgrounds
- Inverted version for dark backgrounds

### Icon Only
- Simplified hand + coupon icon
- Used for app icons, favicons, small spaces

### Text Only
- "DealDrop" in custom typography
- Purple gradient or solid

## ✒️ Typography

### Display Font
- **Primary:** Custom hand-drawn style (similar to logo)
- **Fallback:** "Bangers", "Luckiest Guy", or "Permanent Marker"

### Body Font
- **Primary:** "Inter" or "DM Sans"
- **Weights:** 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

### Monospace (for codes)
- **Primary:** "JetBrains Mono" or "Fira Code"
- Used for displaying promo codes

## 🎫 Coupon Ticket Style

The signature DealDrop coupon ticket style:
- Cream/beige background (#F5E6D3)
- Perforated edges (zigzag border)
- Vintage typography
- Stamp/badge effects
- "SAVINGS", "DEAL", "% OFF" callouts

### CSS Example
```css
.coupon-ticket {
  background: linear-gradient(135deg, #F5E6D3 0%, #E8D5C4 100%);
  border: 2px dashed #D4A84B;
  border-radius: 8px;
  position: relative;
  font-family: 'Courier New', monospace;
}

.coupon-ticket::before,
.coupon-ticket::after {
  content: '';
  position: absolute;
  width: 20px;
  height: 20px;
  background: var(--bg-color);
  border-radius: 50%;
  top: 50%;
  transform: translateY(-50%);
}

.coupon-ticket::before { left: -10px; }
.coupon-ticket::after { right: -10px; }
```

## 🎭 Tone of Voice

- **Triumphant:** "You saved €20! 🎉"
- **Friendly:** "Hey savvy shopper!"
- **Confident:** "We've got your back"
- **Playful:** "Pop some tags, only 99¢!" 
- **Transparent:** "This is an affiliate link (doesn't cost you extra)"

## 📱 App Icon Specifications

### iOS
- 1024x1024 master
- No transparency
- Rounded corners applied by OS

### Android
- Adaptive icon (foreground + background layers)
- 108dp x 108dp safe zone

### Browser Extension
- 16x16, 32x32, 48x48, 128x128
- Transparent background OK

## 🌍 Localized Taglines

| Language | Tagline |
|----------|---------|
| English | Where Coupons Are King! |
| French | Les Coupons Sont Rois ! |
| German | Wo Gutscheine König sind! |
| Spanish | ¡Donde los Cupones son el Rey! |
| Italian | Dove i Coupon Sono Re! |
| Dutch | Waar Kortingscodes Koning Zijn! |

## ✅ Do's and Don'ts

### Do ✅
- Use the triumphant hand-holding-coupons imagery
- Maintain the vintage ticket aesthetic
- Keep the purple/teal color combination
- Show enthusiasm about savings

### Don't ❌
- Use generic "sale" imagery
- Make it look like spam/scam
- Use aggressive "BUY NOW" language
- Hide affiliate disclosures

























