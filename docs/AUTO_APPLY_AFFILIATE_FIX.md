# 🔧 Fix : Garantir l'Affiliation lors de l'Auto-Apply

## 🚨 Problème Actuel

Quand un code promo est **automatiquement appliqué** (Android, Extension, iOS), l'utilisateur est **DÉJÀ sur la page du merchant**. Aucun cookie d'affiliation n'est déposé, donc **aucune commission**.

## ✅ Solution : Redirection Affiliate Avant Checkout

### Principe

Quand un code est auto-appliqué, on doit **rediriger l'utilisateur vers notre lien d'affiliation** avant qu'il finalise l'achat. Cela garantit que :
1. ✅ Notre cookie est le dernier déposé
2. ✅ On utilise le meilleur réseau (via Network Optimizer)
3. ✅ On reçoit la commission

### Implémentation par Plateforme

#### 1. Extension Browser

**Fichier :** `apps/extension/src/content/index.ts`

```typescript
async function autoApplyBestCode(): Promise<void> {
  // ... code actuel ...
  
  if (success) {
    // ✅ NOUVEAU : Récupérer le lien d'affiliation
    const response = await chrome.runtime.sendMessage({
      type: 'GET_AFFILIATE_LINK',
      payload: { 
        domain: window.location.hostname,
        codeId: code.id 
      },
    });
    
    if (response.trackingUrl) {
      // Afficher un overlay pour rediriger vers le lien d'affiliation
      showAffiliateRedirectOverlay(response.trackingUrl, code);
    }
    
    // ... reste du code ...
  }
}

function showAffiliateRedirectOverlay(trackingUrl: string, code: PromoCode) {
  const overlay = document.createElement('div');
  overlay.className = 'thriftshop-affiliate-overlay';
  overlay.innerHTML = `
    <div class="thriftshop-affiliate-banner">
      <div class="content">
        <span class="icon">🎉</span>
        <div class="text">
          <strong>Code appliqué!</strong>
          <p>Finalisez via ThriftShop pour nous soutenir (gratuit pour vous)</p>
        </div>
        <button class="btn-continue" onclick="window.location.href='${trackingUrl}'">
          Continuer
        </button>
        <button class="btn-skip" onclick="this.closest('.thriftshop-affiliate-overlay').remove()">
          Passer
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}
```

#### 2. Android (Accessibility Service)

**Fichier :** `apps/mobile/android/app/src/main/kotlin/me/thriftshop/app/accessibility/CouponAccessibilityService.kt`

```kotlin
private fun onCouponFieldDetected(node: AccessibilityNodeInfo, packageName: String) {
    // ... code actuel ...
    
    if (coupons.isNotEmpty()) {
        val bestCoupon = coupons.first()
        
        // ✅ NOUVEAU : Récupérer le lien d'affiliation
        serviceScope.launch {
            val affiliateUrl = fetchAffiliateLink(domain, bestCoupon.id)
            
            if (affiliateUrl != null) {
                // Afficher une notification avec deep link
                showAffiliateNotification(bestCoupon, affiliateUrl)
            }
            
            // Auto-inject si setting activé
            if (shouldAutoInject()) {
                injectCouponCode(node, bestCoupon.code)
            }
        }
    }
}

private fun showAffiliateNotification(coupon: CouponData, affiliateUrl: String) {
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(affiliateUrl)).apply {
        flags = Intent.FLAG_ACTIVITY_NEW_TASK
        // Retourner à l'app après redirection
        putExtra("return_to_app", true)
    }
    
    val pendingIntent = PendingIntent.getActivity(
        this, 0, intent, 
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
    
    val notification = NotificationCompat.Builder(this, CHANNEL_ID)
        .setContentTitle("Code appliqué! 🎉")
        .setContentText("Finalisez via ThriftShop pour nous soutenir")
        .setSmallIcon(R.drawable.ic_notification)
        .setContentIntent(pendingIntent)
        .setAutoCancel(true)
        .setPriority(NotificationCompat.PRIORITY_HIGH)
        .build()
    
    notificationManager.notify(NOTIFICATION_ID, notification)
}

private suspend fun fetchAffiliateLink(domain: String, codeId: String): String? {
    return try {
        val response = apiService.getAffiliateLink(domain, codeId)
        response.trackingUrl
    } catch (e: Exception) {
        Log.e(TAG, "Error fetching affiliate link: ${e.message}")
        null
    }
}
```

#### 3. iOS (Custom Keyboard)

**Fichier :** `apps/mobile/ios/ThriftShopExtension/KeyboardViewController.swift`

```swift
func showAffiliateButton(affiliateUrl: String) {
    let button = UIButton(type: .system)
    button.setTitle("Finaliser via ThriftShop", for: .normal)
    button.backgroundColor = .systemPurple
    button.setTitleColor(.white, for: .normal)
    button.layer.cornerRadius = 8
    
    button.addAction(UIAction { _ in
        // Ouvrir le lien d'affiliation dans Safari
        if let url = URL(string: affiliateUrl) {
            self.extensionContext?.open(url) { success in
                if success {
                    // Retourner au clavier après redirection
                    self.dismissKeyboard()
                }
            }
        }
    }, for: .touchUpInside)
    
    // Ajouter le bouton au clavier
    self.view.addSubview(button)
}
```

### API Endpoint à Créer

**Fichier :** `packages/api/src/routes/affiliate.ts`

```typescript
/**
 * GET /api/affiliate/auto-apply/:domain
 * Get affiliate link for auto-apply scenarios
 */
affiliateRouter.get('/auto-apply/:domain', async (req, res, next) => {
  try {
    const { domain } = req.params;
    const { codeId } = req.query;
    
    const result = await getShopLink(domain, codeId as string);
    
    res.json({
      success: true,
      data: {
        trackingUrl: result.isAffiliate ? result.url : null,
        disclosure: result.disclosure,
      },
    });
  } catch (error) {
    next(error);
  }
});
```

## 📊 Résultat Attendu

Après implémentation :

1. ✅ Code auto-appliqué
2. ✅ Utilisateur redirigé vers notre lien d'affiliation
3. ✅ Cookie d'affiliation déposé (dernier cookie)
4. ✅ Utilisateur revient sur la page de checkout
5. ✅ Utilisateur finalise l'achat
6. ✅ **Commission attribuée à ThriftShop** 🎉

## 🎯 Priorité

**CRITIQUE** - Sans cette fonctionnalité, on perd toutes les commissions des utilisateurs qui utilisent l'auto-apply.

---

## 📋 Alternatives Moins Intrusives

Voir `docs/AUTO_APPLY_AFFILIATE_ALTERNATIVES.md` pour des alternatives au bouton "Finaliser via ThriftShop" :

1. **Banner Discrète** (Recommandée) - Petit banner en haut, non-bloquant
2. **Toast Notification** - Notification discrète en bas de l'écran
3. **Intégration Naturelle** - Modifier le bouton checkout pour passer par notre lien
4. **Message Contextuel** - Message à côté du champ promo
5. **Redirection Silencieuse** - Redirection automatique en arrière-plan
6. **Option Paramètres** - Laisser l'utilisateur choisir

**Recommandation :** Combiner Banner Discrète + Option Paramètres

