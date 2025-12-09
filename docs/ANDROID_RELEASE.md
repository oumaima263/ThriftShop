# Android Release Guide - ThriftShop

## Commandes de Build

### Build pour Production (App Bundle pour Play Store)

```bash
cd apps/mobile
pnpm build:android --profile production
```

Ou directement avec EAS CLI :

```bash
cd apps/mobile
eas build --platform android --profile production
```

### Build pour Preview/Test (APK)

```bash
cd apps/mobile
eas build --platform android --profile preview
```

## Emplacement du Bundle Android

Après le build, le fichier `.aab` (Android App Bundle) sera disponible via :

1. **EAS Build Dashboard** : https://expo.dev/accounts/qalamsoftware/projects/thriftshop/builds
2. **Téléchargement direct** : Le lien de téléchargement sera affiché dans le terminal après le build
3. **EAS CLI** : `eas build:list` pour voir tous les builds

Le fichier sera nommé : `thriftshop-{version}-{buildNumber}.aab`

## Notes de Version pour Google Play Store

### Version 1.0.0 (Première Release)

**Format pour Google Play Console (copier-coller directement) :**

```
<en-US>
🎫 Auto-apply promo codes while shopping
🔍 Find codes for your favorite stores
📱 Custom keyboard suggests codes in any app
⚡ Codes verified every minute
🌍 Multi-language support
💚 Support us via affiliate links (no extra cost)

Enable accessibility service for auto-fill. Browse codes, search stores, save favorites. Syncs with web & Chrome extension.

thriftshop.me | contact@qalamsoftware.fr

</en-US>

<fr-FR>
🎫 Application automatique de codes promo
🔍 Trouvez des codes pour vos magasins préférés
📱 Clavier personnalisé suggère des codes dans toute app
⚡ Codes vérifiés toutes les minutes
🌍 Support multi-langues
💚 Soutenez-nous via liens affiliés (sans coût supplémentaire)

Activez le service d'accessibilité pour le remplissage auto. Parcourez les codes, recherchez des magasins, sauvegardez vos favoris. Synchronisé avec le web et l'extension Chrome.

thriftshop.me | contact@qalamsoftware.fr

</fr-FR>

<de-DE>
🎫 Automatische Anwendung von Gutscheincodes
🔍 Finden Sie Codes für Ihre Lieblingsgeschäfte
📱 Benutzerdefinierte Tastatur schlägt Codes in jeder App vor
⚡ Codes werden jede Minute überprüft
🌍 Mehrsprachige Unterstützung
💚 Unterstützen Sie uns über Affiliate-Links (keine zusätzlichen Kosten)

Aktivieren Sie den Barrierefreiheitsdienst für automatisches Ausfüllen. Durchsuchen Sie Codes, suchen Sie Geschäfte, speichern Sie Favoriten. Synchronisiert mit Web & Chrome-Erweiterung.

thriftshop.me | contact@qalamsoftware.fr

</de-DE>

<es-ES>
🎫 Aplicación automática de códigos promocionales
🔍 Encuentra códigos para tus tiendas favoritas
📱 Teclado personalizado sugiere códigos en cualquier app
⚡ Códigos verificados cada minuto
🌍 Soporte multiidioma
💚 Apóyanos mediante enlaces de afiliados (sin costo adicional)

Activa el servicio de accesibilidad para autocompletar. Navega códigos, busca tiendas, guarda favoritos. Sincronizado con web y extensión Chrome.

thriftshop.me | contact@qalamsoftware.fr

</es-ES>

<it-IT>
🎫 Applicazione automatica di codici promozionali
🔍 Trova codici per i tuoi negozi preferiti
📱 Tastiera personalizzata suggerisce codici in qualsiasi app
⚡ Codici verificati ogni minuto
🌍 Supporto multilingua
💚 Supportaci tramite link affiliati (nessun costo aggiuntivo)

Attiva il servizio di accessibilità per l'autocompletamento. Sfoglia codici, cerca negozi, salva preferiti. Sincronizzato con web ed estensione Chrome.

thriftshop.me | contact@qalamsoftware.fr

</it-IT>

<nl-NL>
🎫 Automatische toepassing van kortingscodes
🔍 Vind codes voor je favoriete winkels
📱 Aangepast toetsenbord suggereert codes in elke app
⚡ Codes elke minuut geverifieerd
🌍 Meertalige ondersteuning
💚 Steun ons via affiliate links (geen extra kosten)

Activeer toegankelijkheidsservice voor automatisch invullen. Blader door codes, zoek winkels, bewaar favorieten. Gesynchroniseerd met web & Chrome extensie.

thriftshop.me | contact@qalamsoftware.fr

</nl-NL>

<pt-PT>
🎫 Aplicação automática de códigos promocionais
🔍 Encontre códigos para suas lojas favoritas
📱 Teclado personalizado sugere códigos em qualquer app
⚡ Códigos verificados a cada minuto
🌍 Suporte multilíngue
💚 Apoie-nos via links de afiliados (sem custo adicional)

Ative o serviço de acessibilidade para preenchimento automático. Navegue códigos, pesquise lojas, salve favoritos. Sincronizado com web e extensão Chrome.

thriftshop.me | contact@qalamsoftware.fr

</pt-PT>

<pl-PL>
🎫 Automatyczne stosowanie kodów promocyjnych
🔍 Znajdź kody dla swoich ulubionych sklepów
📱 Niestandardowa klawiatura sugeruje kody w każdej aplikacji
⚡ Kody weryfikowane co minutę
🌍 Obsługa wielu języków
💚 Wspieraj nas przez linki partnerskie (bez dodatkowych kosztów)

Włącz usługę ułatwień dostępu do automatycznego wypełniania. Przeglądaj kody, szukaj sklepów, zapisuj ulubione. Synchronizowane z web i rozszerzeniem Chrome.

thriftshop.me | contact@qalamsoftware.fr

</pl-PL>

<cs-CZ>
🎫 Automatické použití promo kódů
🔍 Najděte kódy pro vaše oblíbené obchody
📱 Vlastní klávesnice navrhuje kódy v jakékoli aplikaci
⚡ Kódy ověřovány každou minutu
🌍 Vícejazyčná podpora
💚 Podpořte nás prostřednictvím affiliate odkazů (bez dalších nákladů)

Aktivujte službu usnadnění přístupu pro automatické vyplňování. Procházejte kódy, vyhledávejte obchody, ukládejte oblíbené. Synchronizováno s webem a rozšířením Chrome.

thriftshop.me | contact@qalamsoftware.fr

</cs-CZ>

<da-DK>
🎫 Automatisk anvendelse af rabatkoder
🔍 Find koder til dine favoritbutikker
📱 Brugerdefineret tastatur foreslår koder i enhver app
⚡ Koder verificeret hvert minut
🌍 Flersproget support
💚 Støt os via affiliate links (ingen ekstra omkostninger)

Aktivér tilgængelighedstjeneste til automatisk udfyldning. Gennemse koder, søg butikker, gem favoritter. Synkroniseret med web & Chrome-udvidelse.

thriftshop.me | contact@qalamsoftware.fr

</da-DK>

<fi-FI>
🎫 Automaattinen kuponkikoodien käyttö
🔍 Löydä koodit suosikkikaupoillesi
📱 Mukautettu näppäimistö ehdottaa koodeja missä tahansa sovelluksessa
⚡ Koodit vahvistetaan minuutin välein
🌍 Monikielinen tuki
💚 Tue meitä affiliate-linkkien kautta (ei lisäkustannuksia)

Ota käyttöön saavutettavuuspalvelu automaattista täyttöä varten. Selaa koodeja, etsi kauppoja, tallenna suosikit. Synkronoitu web- ja Chrome-laajennuksen kanssa.

thriftshop.me | contact@qalamsoftware.fr

</fi-FI>

<ro-RO>
🎫 Aplicare automată a codurilor promoționale
🔍 Găsește coduri pentru magazinele tale preferate
📱 Tastatură personalizată sugerează coduri în orice aplicație
⚡ Coduri verificate în fiecare minut
🌍 Suport multilingv
💚 Sprijină-ne prin linkuri de afiliere (fără costuri suplimentare)

Activează serviciul de accesibilitate pentru completare automată. Navighează coduri, caută magazine, salvează favorite. Sincronizat cu web și extensia Chrome.

thriftshop.me | contact@qalamsoftware.fr

</ro-RO>

<hu-HU>
🎫 Promóciós kódok automatikus alkalmazása
🔍 Keressen kódokat kedvenc üzleteihez
📱 Egyedi billentyűzet javasol kódokat bármely alkalmazásban
⚡ Kódok percenként ellenőrizve
🌍 Többnyelvű támogatás
💚 Támogasson minket affiliate linkekkel (nincs extra költség)

Aktiválja a hozzáférhetőségi szolgáltatást az automatikus kitöltéshez. Böngésszen kódokat, keressen üzleteket, mentsen kedvenceket. Szinkronizálva a web és Chrome bővítménnyel.

thriftshop.me | contact@qalamsoftware.fr

</hu-HU>

<el-GR>
🎫 Αυτόματη εφαρμογή κωδικών προσφοράς
🔍 Βρείτε κωδικούς για τα αγαπημένα σας καταστήματα
📱 Προσαρμοσμένο πληκτρολόγιο προτείνει κωδικούς σε οποιαδήποτε εφαρμογή
⚡ Κωδικοί επαληθευμένοι κάθε λεπτό
🌍 Υποστήριξη πολλών γλωσσών
💚 Υποστηρίξτε μας μέσω συνεργατικών συνδέσμων (χωρίς επιπλέον κόστος)

Ενεργοποιήστε την υπηρεσία προσβασιμότητας για αυτόματη συμπλήρωση. Περιηγηθείτε σε κωδικούς, αναζητήστε καταστήματα, αποθηκεύστε αγαπημένα. Συγχρονισμένο με web και επέκταση Chrome.

thriftshop.me | contact@qalamsoftware.fr

</el-GR>

<sv-SE>
🎫 Automatisk tillämpning av rabattkoder
🔍 Hitta koder för dina favoritbutiker
📱 Anpassat tangentbord föreslår koder i vilken app som helst
⚡ Koder verifieras varje minut
🌍 Flerspråkigt stöd
💚 Stöd oss via affiliate-länkar (inga extra kostnader)

Aktivera tillgänglighetstjänsten för automatisk ifyllning. Bläddra koder, sök butiker, spara favoriter. Synkroniserat med webb och Chrome-tillägg.

thriftshop.me | contact@qalamsoftware.fr

</sv-SE>

<no-NO>
🎫 Automatisk bruk av rabattkoder
🔍 Finn koder for favorittbutikkene dine
📱 Tilpasset tastatur foreslår koder i hvilken som helst app
⚡ Koder verifisert hvert minutt
🌍 Flerspråklig støtte
💚 Støtt oss via affiliate-lenker (ingen ekstra kostnad)

Aktiver tilgjengelighetstjenesten for automatisk utfylling. Bla gjennom koder, søk butikker, lagre favoritter. Synkronisert med web og Chrome-utvidelse.

thriftshop.me | contact@qalamsoftware.fr

</no-NO>
```

---

### Template pour futures versions

**Version X.Y.Z**

**Nouveautés :**
- [Liste des nouvelles fonctionnalités]

**Améliorations :**
- [Liste des améliorations]

**Corrections de bugs :**
- [Liste des bugs corrigés]

---

## Processus de Release

1. **Vérifier la version** dans `apps/mobile/app.json` :
   ```json
   "version": "1.0.0"
   ```

2. **Lancer le build** :
   ```bash
   cd apps/mobile
   eas build --platform android --profile production
   ```

3. **Attendre la fin du build** (15-30 minutes)

4. **Télécharger le .aab** depuis le dashboard EAS

5. **Uploader sur Google Play Console** :
   - Aller sur https://play.google.com/console
   - Sélectionner l'app ThriftShop
   - Créer une nouvelle release
   - Uploader le fichier .aab
   - Ajouter les notes de version ci-dessus
   - Soumettre pour review

6. **Vérifier les métadonnées** :
   - Titre : ThriftShop - Codes Promo Automatiques
   - Description courte : Économisez automatiquement avec des codes promo vérifiés
   - Description longue : [Utiliser les notes de version]
   - Catégorie : Shopping
   - Contenu : Tout public

## Informations Techniques

- **Package Name** : `me.thriftshop.app`
- **Version Code** : Auto-incrémenté par EAS
- **Min SDK** : 24 (Android 7.0)
- **Target SDK** : 34 (Android 14)
- **Build Type** : App Bundle (.aab)
- **Signing** : Géré par EAS (Google Play App Signing)

## Checklist Pre-Release

- [ ] Version mise à jour dans `app.json`
- [ ] Tous les tests passent (`pnpm test`)
- [ ] Linting OK (`pnpm lint`)
- [ ] Build local réussi
- [ ] Notes de version préparées
- [ ] Screenshots à jour (si nécessaire)
- [ ] Politique de confidentialité accessible
- [ ] Support email configuré

