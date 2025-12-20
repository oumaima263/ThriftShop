# Google Play Data Safety Declaration

## 📋 Texte à copier-coller dans Google Play Console

Lors de la publication sur Google Play, vous devrez remplir le formulaire "Data Safety".
Voici les réponses à fournir :

---

## Section: Data Collection

### Does your app collect or share any of the required user data types?
**Réponse:** Yes

### Data types collected:

#### App activity
- **App interactions:** YES (collected)
  - Purpose: Analytics, App functionality
  - Is this data processed ephemerally? No
  - Is this data required or optional? Required
  - Reason: "We collect anonymous statistics about promo code usage (success/failure rates) to improve our code rankings. No personal information is attached to this data."

#### Device or other IDs
- **Device or other IDs:** NO (not collected)

---

## Section: Data Sharing

### Is any of the collected data shared with third parties?
**Réponse:** No

---

## Section: Security Practices

### Is all of the user data collected by your app encrypted in transit?
**Réponse:** Yes

### Do you provide a way for users to request that their data is deleted?
**Réponse:** Yes
- Contact: privacy@thriftshop.me

---

## Section: Accessibility Service Declaration

### Does your app use Accessibility Service?
**Réponse:** Yes

### Accessibility API usage declaration (CRITICAL - Copy exactly):

```
ThriftShop uses the Accessibility Service API exclusively to detect promo code 
input fields in shopping applications and automatically insert discount codes 
to help users save money.

SPECIFIC FUNCTIONALITY:
- Scans view hierarchies to find text input fields with IDs or labels containing 
  keywords: "promo", "coupon", "code", "voucher", "discount", "gutschein", "rabatt"
- Inserts promo codes ONLY into detected promo code fields
- Works only in recognized e-commerce/shopping applications

DATA NOT COLLECTED:
- We do NOT read emails, messages, or any communication content
- We do NOT access passwords, PINs, or login credentials
- We do NOT view credit card numbers, CVV, or any payment information
- We do NOT monitor keystrokes outside of promo code input fields
- We do NOT collect any personal or sensitive user information
- We do NOT track user activity across other applications

DATA TRANSMITTED:
- Anonymous success/failure statistics for promo codes (no PII attached)
- No personal data is ever transmitted to our servers

USER CONTROL:
- Users can disable the service at any time via Settings → Accessibility → ThriftShop
- The app continues to function without auto-fill capability when disabled

PRIVACY POLICY:
Full details available at: https://thriftshop.me/privacy#accessibility-service
```

---

## Section: Sensitive Permissions

### Why does your app need the BIND_ACCESSIBILITY_SERVICE permission?

```
Our app provides automatic promo code application functionality, similar to 
password managers that auto-fill login credentials. We use the Accessibility 
Service to:

1. DETECT promo code input fields in shopping apps by scanning for specific 
   keywords in field IDs/labels (e.g., "promo", "coupon", "discount")

2. INSERT discount codes into those specific fields to save users money

This permission is essential for our core functionality. Without it, users 
would have to manually copy and paste each promo code, which defeats the 
purpose of our auto-apply feature.

We have implemented strict safeguards:
- Only activate in recognized shopping applications
- Only interact with promo code fields (not passwords, payments, or messages)
- No personal data is read or transmitted
- Users maintain full control and can disable anytime

Our implementation follows Google's Accessibility Service best practices and 
respects user privacy at all times.
```

---

## ⚠️ Important Notes

1. **Privacy Policy URL:** Make sure `https://thriftshop.me/privacy` is live BEFORE submitting

2. **Accessibility Policy URL:** Direct link to the section: `https://thriftshop.me/privacy#accessibility-service`

3. **If rejected:** Google may ask for a video demonstration. Prepare a screen recording showing:
   - Opening a shopping app (e.g., Amazon, Zalando)
   - Navigating to checkout
   - ThriftShop automatically detecting the promo code field
   - ThriftShop inserting a code
   - The code being applied successfully

4. **Response time:** Google typically reviews accessibility declarations within 3-7 days

---

## 📧 Contact for Questions

If Google Play requests additional information:
- Email: contact@qalamsoftware.com
- Developer: Qalam Software
























