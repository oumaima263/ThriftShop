const x=['input[name*="promo"]','input[name*="coupon"]','input[name*="discount"]','input[name*="voucher"]','input[name*="gift"]','input[name*="code"]','input[name*="offer"]','input[name*="redeem"]','input[name*="promotion"]','input[name*="savings"]','input[name*="reward"]','input[name*="bonus"]','input[name*="certificate"]','input[id*="promo"]','input[id*="coupon"]','input[id*="discount"]','input[id*="voucher"]','input[id*="giftcard"]','input[id*="gift-card"]','input[id*="offer"]','input[id*="redeem"]','input[id*="promotion"]','input[placeholder*="promo"]','input[placeholder*="coupon"]','input[placeholder*="discount"]','input[placeholder*="code"]','input[placeholder*="voucher"]','input[placeholder*="gift"]','input[placeholder*="enter code"]','input[placeholder*="enter promo"]','input[placeholder*="enter coupon"]','input[placeholder*="have a code"]','input[placeholder*="got a code"]','input[placeholder*="redeem"]','input[class*="promo"]','input[class*="coupon"]','input[class*="discount"]','input[class*="voucher"]','input[class*="giftcard"]','input[name*="code_promo"]','input[name*="codepromo"]','input[name*="code-promo"]','input[placeholder*="code promo"]','input[placeholder*="réduction"]','input[placeholder*="reduction"]','input[placeholder*="bon de réduction"]','input[placeholder*="code de réduction"]','input[placeholder*="entrez votre code"]','input[placeholder*="votre code"]','input[name*="bon_reduction"]','input[name*="cheque_cadeau"]','input[placeholder*="carte cadeau"]','input[name*="gutschein"]','input[placeholder*="gutschein"]','input[placeholder*="gutscheincode"]','input[name*="rabatt"]','input[placeholder*="rabattcode"]','input[placeholder*="aktionscode"]','input[name*="aktionscode"]','input[placeholder*="code eingeben"]','input[placeholder*="geschenkkarte"]','input[name*="geschenkkarte"]','input[name*="codigo"]','input[name*="cupon"]','input[placeholder*="código"]','input[placeholder*="cupón"]','input[placeholder*="descuento"]','input[placeholder*="código promocional"]','input[placeholder*="introduce tu código"]','input[placeholder*="tarjeta regalo"]','input[name*="codigo_descuento"]','input[name*="codice"]','input[placeholder*="codice sconto"]','input[placeholder*="codice promozionale"]','input[placeholder*="buono sconto"]','input[placeholder*="inserisci codice"]','input[name*="buono"]','input[placeholder*="carta regalo"]','input[name*="korting"]','input[placeholder*="kortingscode"]','input[placeholder*="actiecode"]','input[placeholder*="vouchercode"]','input[placeholder*="cadeaukaart"]','input[name*="actiecode"]','input[name*="cadeaubon"]','input[name*="cupom"]','input[placeholder*="cupom"]','input[placeholder*="código de desconto"]','input[placeholder*="vale desconto"]','input[placeholder*="cartão presente"]','input[name*="codigo_desconto"]','input[name*="kupon"]','input[placeholder*="kupon"]','input[placeholder*="kod rabatowy"]','input[placeholder*="kod promocyjny"]','input[name*="kod_rabatowy"]','input[placeholder*="karta podarunkowa"]','input[placeholder*="rabattkod"]','input[placeholder*="kampanjkod"]','input[name*="rabattkod"]','input[placeholder*="presentkort"]','input[placeholder*="rabatkode"]','input[placeholder*="kampagnekode"]','input[name*="rabatkode"]','input[placeholder*="gavekort"]','input[placeholder*="rabattkode"]','input[placeholder*="kampanjekode"]','input[name*="kampanjekode"]','input[placeholder*="gavekort"]','input[placeholder*="alennuskoodi"]','input[placeholder*="tarjouskoodi"]','input[name*="alennuskoodi"]','input[placeholder*="lahjakortti"]','input[placeholder*="slevový kód"]','input[placeholder*="kupón"]','input[name*="slevovy_kod"]','input[placeholder*="dárková karta"]','input[placeholder*="kuponkód"]','input[placeholder*="kedvezménykód"]','input[name*="kuponkod"]','input[placeholder*="ajándékkártya"]','input[placeholder*="cod promoțional"]','input[placeholder*="cod reducere"]','input[placeholder*="cupon"]','input[name*="cod_reducere"]','input[placeholder*="κωδικός"]','input[placeholder*="κουπόνι"]','input[placeholder*="έκπτωση"]','input[data-testid*="promo"]','input[data-testid*="coupon"]','input[data-testid*="discount"]','input[data-testid*="voucher"]','input[data-cy*="promo"]','input[data-cy*="coupon"]','input[data-qa*="promo"]','input[data-qa*="coupon"]','input[aria-label*="promo"]','input[aria-label*="coupon"]','input[aria-label*="discount"]','input[aria-label*="code"]',"#checkout_reduction_code",'input[name="checkout[reduction_code]"]',"#discount-code",'input.field__input[name*="discount"]',"#coupon_code",'input[name="coupon_code"]',".woocommerce-form-coupon input","#coupon_code","#discount-coupon-form input",'input[name="coupon_code"]','input[name="discount_name"]',"#discount_name",'input[name="couponcode"]',"#couponcode",'input[data-test="discount-input"]','input[data-hook*="coupon"]','input[data-hook*="promo"]'],C=['button[type="submit"]','button[class*="apply"]','button[class*="submit"]','button[class*="redeem"]','button[class*="coupon"]','button[class*="promo"]','button[id*="apply"]','button[id*="redeem"]','input[type="submit"]','[class*="apply-btn"]','[class*="promo-btn"]','[class*="coupon-btn"]','[class*="discount-btn"]','button[data-testid*="apply"]','button[data-testid*="redeem"]','button[data-action*="apply"]','button[name="checkout[submit]"]',".field__input-btn",'button[name="apply_coupon"]',".woocommerce-form-coupon button","#discount-coupon-form button","button.action.apply"],E=["apply","submit","add","use","redeem","activate","validate","ok","go","appliquer","valider","utiliser","ajouter","ok","einlösen","anwenden","bestätigen","aktivieren","aplicar","canjear","validar","usar","añadir","applica","usa","riscatta","conferma","aggiungi","toepassen","inwisselen","gebruiken","toevoegen","aplicar","usar","resgatar","validar","zastosuj","użyj","dodaj","aktywuj","använd","lägg till","aktivera","anvend","tilføj","indløs","bruk","legg til","løs inn","käytä","lisää","lunasta","použít","přidat","aktivovat","alkalmaz","hozzáad","beváltás","aplică","folosește","adaugă","εφαρμογή","προσθήκη","χρήση"];function l(){for(const e of x)try{const t=document.querySelector(e);if(t&&k(t))return console.log("🎯 Found promo input with selector:",e),t}catch{}const o=document.querySelectorAll('input[type="text"], input:not([type])');for(const e of o)if(z(e))return console.log("🎯 Found promo input via heuristics"),e;return null}function k(o){const e=window.getComputedStyle(o),t=o.getBoundingClientRect();return e.display!=="none"&&e.visibility!=="hidden"&&e.opacity!=="0"&&t.width>0&&t.height>0}function z(o){var c;if(!k(o))return!1;const e=["promo","coupon","discount","voucher","code","gift","offer","redeem","promotion","savings","reward","bonus","certificate","réduction","reduction","bon","cadeau","offre","gutschein","rabatt","aktionscode","geschenk","código","cupón","descuento","oferta","regalo","codice","sconto","buono","offerta","regalo","korting","actiecode","cadeaubon","aanbieding","cupom","desconto","vale","oferta","presente","kupon","rabat","zniżka","promocja","rabattkod","kampanjkod","presentkort","erbjudande","rabatkode","gavekort","tilbud","rabattkode","kampanjekode","gavekort","alennuskoodi","tarjouskoodi","lahjakortti","sleva","kupón","dárek","kupon","kedvezmény","ajándék","reducere","cupon","cadou","κωδικός","κουπόνι","έκπτωση","δώρο"],t=[o.name,o.id,o.placeholder,o.getAttribute("aria-label"),o.className].filter(Boolean).join(" ").toLowerCase();if(e.some(a=>t.includes(a)))return!0;const n=document.querySelector(`label[for="${o.id}"]`);if(n&&e.some(a=>{var r;return(r=n.textContent)==null?void 0:r.toLowerCase().includes(a)}))return!0;const i=o.closest("div, form, section");if(i){const a=((c=i.textContent)==null?void 0:c.toLowerCase())||"",r=e.some(w=>a.includes(w)),v=i.querySelectorAll("input").length;if(r&&v<=2)return!0}return!1}function _(o){var n;const e=o.closest("div, form, section");if(!e)return null;for(const i of C)try{const c=e.querySelector(i);if(c)return c}catch{}const t=e.querySelectorAll('button, input[type="submit"]');for(const i of t){const c=((n=i.textContent)==null?void 0:n.toLowerCase())||"";if(E.some(a=>c.includes(a)))return i}return t[0]||null}class y{constructor(e){this.input=e,this.applyButton=_(e)}async applyCode(e){try{return this.clearInput(),await this.typeCode(e),await this.submitCode()?(await this.waitForResponse(),this.checkSuccess()):!1}catch(t){return console.error("Failed to apply code:",t),!1}}clearInput(){this.input.value="",this.input.dispatchEvent(new Event("input",{bubbles:!0})),this.input.dispatchEvent(new Event("change",{bubbles:!0}))}async typeCode(e){this.input.focus(),this.input.value=e,this.input.dispatchEvent(new Event("input",{bubbles:!0})),this.input.dispatchEvent(new Event("change",{bubbles:!0})),this.input.dispatchEvent(new KeyboardEvent("keyup",{key:e.slice(-1),bubbles:!0})),await this.sleep(100)}async submitCode(){if(this.applyButton)return this.applyButton.click(),!0;const e=this.input.closest("form");if(e){const t=new Event("submit",{bubbles:!0,cancelable:!0});return e.dispatchEvent(t),t.defaultPrevented||e.submit(),!0}return this.input.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:!0})),!0}async waitForResponse(){await this.sleep(1500);const e=['[class*="loading"]','[class*="spinner"]','[class*="processing"]'];for(const t of e){const n=document.querySelector(t);n&&await this.waitForElementToDisappear(n,5e3)}}checkSuccess(){var c;const e=document.body.innerText.toLowerCase(),t=["code applied","discount applied","coupon applied","promo applied","successfully applied","code accepted","voucher applied","savings applied","you saved","discount added","promotion applied","code redeemed","code accepté","réduction appliquée","code appliqué","coupon appliqué","économisé","remise appliquée","bon appliqué","code validé","gutschein eingelöst","code eingelöst","rabatt angewendet","gespart","code akzeptiert","erfolgreich eingelöst","rabattcode aktiviert","código aplicado","cupón aplicado","descuento aplicado","ahorrado","código aceptado","promoción aplicada","código canjeado","codice applicato","sconto applicato","buono applicato","risparmiato","codice accettato","promozione applicata","coupon applicato","korting toegepast","code toegepast","bespaard","voucher toegepast","kortingscode geaccepteerd","actie toegepast","cupom aplicado","código aplicado","desconto aplicado","economizou","código aceito","promoção aplicada","vale aplicado","kod zastosowany","rabat naliczony","kupon zastosowany","zaoszczędzono","kod tillämpad","rabatt tillämpad","sparat","kampanjkod aktiverad","kode anvendt","rabat tilføjet","sparet","rabatkode aktiveret","kode brukt","rabatt lagt til","spart","kampanjekode aktivert","koodi käytetty","alennus lisätty","säästit","tarjouskoodi aktivoitu","kód použit","sleva uplatněna","ušetřeno","kupón aktivován","kód alkalmazva","kedvezmény hozzáadva","megtakarítás","kupon aktiválva","cod aplicat","reducere aplicată","economisit","cupon activat","κωδικός εφαρμόστηκε","έκπτωση προστέθηκε","εξοικονομήσατε"];if(["invalid code","expired code","code not valid","incorrect code","not applicable","minimum purchase","does not apply","code not found","already used","cannot be applied","not eligible","invalid coupon","expired coupon","code has expired","promo code invalid","code incorrect","code expiré","code invalide","code non valide","achat minimum","ne s'applique pas","code introuvable","déjà utilisé","ungültiger code","code abgelaufen","code nicht gültig","mindestbestellwert","nicht anwendbar","bereits verwendet","code nicht gefunden","código inválido","código expirado","código incorrecto","compra mínima","no aplicable","ya utilizado","código no encontrado","cupón inválido","codice non valido","codice scaduto","codice errato","acquisto minimo","non applicabile","già utilizzato","codice non trovato","ongeldige code","code verlopen","code niet geldig","minimale bestelling","niet van toepassing","al gebruikt","code niet gevonden","código inválido","código expirado","código incorreto","compra mínima","não aplicável","já utilizado","código não encontrado","nieprawidłowy kod","kod wygasł","minimalne zamówienie","już użyty","ogiltig kod","koden har gått ut","minsta köp","redan använd","ugyldig kode","koden er udløbet","minimumskøb","allerede brugt","ugyldig kode","koden har utløpt","minimumskjøp","allerede brukt","virheellinen koodi","koodi vanhentunut","minimitilaus","jo käytetty","neplatný kód","kód vypršel","minimální objednávka","již použito","érvénytelen kód","lejárt kód","minimum rendelés","már felhasználva","cod invalid","cod expirat","comandă minimă","deja utilizat","μη έγκυρος κωδικός","ο κωδικός έληξε","ελάχιστη αγορά","ήδη χρησιμοποιημένος"].some(a=>e.includes(a)))return!1;if(t.some(a=>e.includes(a)))return!0;const i=['[class*="discount"]','[class*="savings"]','[class*="promo-applied"]','[class*="coupon-applied"]'];for(const a of i){const r=document.querySelector(a);if(r&&((c=r.textContent)!=null&&c.match(/[-−][\d,.]+/)))return!0}return this.input.value!==""}async waitForElementToDisappear(e,t){const n=Date.now();for(;Date.now()-n<t;){if(!document.contains(e)||e.offsetParent===null)return;await this.sleep(100)}}sleep(e){return new Promise(t=>setTimeout(t,e))}}const p="thriftshop_pending_code",j=30*60*1e3;function S(o){const e=document.createElement("div");return e.textContent=o,e.innerHTML}async function T(o,e){const t={code:o,merchant:e,timestamp:Date.now(),applied:!1};await chrome.storage.local.set({[p]:t}),console.log("💾 Stored pending code:",o,"for",e)}async function I(){const e=(await chrome.storage.local.get(p))[p];return e?Date.now()-e.timestamp>j?(await L(),null):e.applied?null:e:null}async function L(){await chrome.storage.local.remove(p)}async function d(){const e=(await chrome.storage.local.get(p))[p];e&&(e.applied=!0,await chrome.storage.local.set({[p]:e}))}function P(o){const e=window.location.hostname.replace("www.",""),t=o.replace("www.","");return e.includes(t)||t.includes(e)}async function s(){const o=await I();if(!o)return!1;if(!P(o.merchant))return console.log("🚫 Not on matching merchant site"),!1;if(console.log("🎯 Attempting auto-fill for:",o.code),await g(1e3),await h(o.code))return await d(),f(o.code),!0;for(let t=0;t<5;t++)if(await g(2e3),await h(o.code))return await d(),f(o.code),!0;return F(o.code),await d(),!1}async function h(o){const e=l();if(!e)return!1;try{return await new y(e).applyCode(o)}catch(t){return console.error("Failed to apply code:",t),!1}}function f(o){const e=document.getElementById("thriftshop-autofill-notification");e&&e.remove();const t=document.createElement("div");t.id="thriftshop-autofill-notification",t.innerHTML=`
    <style>
      #thriftshop-autofill-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
        color: white;
        padding: 16px 20px;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(139, 92, 246, 0.3);
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
        max-width: 320px;
        animation: slideIn 0.3s ease-out;
      }
      @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      #thriftshop-autofill-notification .header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
      }
      #thriftshop-autofill-notification .logo {
        font-size: 24px;
      }
      #thriftshop-autofill-notification .title {
        font-weight: bold;
        font-size: 14px;
      }
      #thriftshop-autofill-notification .message {
        font-size: 13px;
        opacity: 0.9;
      }
      #thriftshop-autofill-notification .code {
        background: rgba(255,255,255,0.2);
        padding: 4px 8px;
        border-radius: 4px;
        font-family: monospace;
        font-weight: bold;
      }
      #thriftshop-autofill-notification .close {
        position: absolute;
        top: 8px;
        right: 8px;
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        font-size: 18px;
        opacity: 0.7;
      }
      #thriftshop-autofill-notification .close:hover {
        opacity: 1;
      }
    </style>
    <button class="close" onclick="this.parentElement.remove()">×</button>
    <div class="header">
      <span class="logo">🛍️</span>
      <span class="title">ThriftShop</span>
    </div>
    <div class="message">
      ✅ Code <span class="code">${S(o)}</span> appliqué automatiquement!
    </div>
  `,document.body.appendChild(t),setTimeout(()=>{t.style.animation="slideIn 0.3s ease-out reverse",setTimeout(()=>t.remove(),300)},5e3)}function F(o){const e=document.getElementById("thriftshop-manual-notification");e&&e.remove();const t=document.createElement("div");t.id="thriftshop-manual-notification",t.innerHTML=`
    <style>
      #thriftshop-manual-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #1F2937;
        color: white;
        padding: 20px;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        border: 1px solid #374151;
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
        max-width: 320px;
        animation: slideIn 0.3s ease-out;
      }
      @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      #thriftshop-manual-notification .header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
      }
      #thriftshop-manual-notification .logo {
        font-size: 24px;
      }
      #thriftshop-manual-notification .title {
        font-weight: bold;
        font-size: 16px;
      }
      #thriftshop-manual-notification .code-box {
        background: #374151;
        padding: 12px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
      }
      #thriftshop-manual-notification .code {
        font-family: monospace;
        font-size: 18px;
        font-weight: bold;
        color: #8B5CF6;
      }
      #thriftshop-manual-notification .copy-btn {
        background: #8B5CF6;
        color: white;
        border: none;
        padding: 8px 12px;
        border-radius: 6px;
        cursor: pointer;
        font-weight: bold;
        font-size: 12px;
      }
      #thriftshop-manual-notification .copy-btn:hover {
        background: #7C3AED;
      }
      #thriftshop-manual-notification .message {
        font-size: 12px;
        color: #9CA3AF;
      }
      #thriftshop-manual-notification .close {
        position: absolute;
        top: 8px;
        right: 8px;
        background: none;
        border: none;
        color: #6B7280;
        cursor: pointer;
        font-size: 18px;
      }
      #thriftshop-manual-notification .close:hover {
        color: white;
      }
    </style>
    <button class="close" onclick="this.parentElement.remove()">×</button>
    <div class="header">
      <span class="logo">🛍️</span>
      <span class="title">ThriftShop</span>
    </div>
    <div class="code-box">
      <span class="code" id="thriftshop-code-value"></span>
      <button class="copy-btn" id="thriftshop-copy-btn">
        Copier
      </button>
    </div>
    <div class="message">
      Collez ce code dans le champ "Code promo" au moment du paiement.
    </div>
  `,document.body.appendChild(t);const n=document.getElementById("thriftshop-code-value");n&&(n.textContent=o);const i=document.getElementById("thriftshop-copy-btn");i&&i.addEventListener("click",()=>{navigator.clipboard.writeText(o),i.textContent="Copié!"}),setTimeout(()=>{t.style.animation="slideIn 0.3s ease-out reverse",setTimeout(()=>t.remove(),300)},3e4)}function g(o){return new Promise(e=>setTimeout(e,o))}function m(){document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>s()):s();let o=location.href;new MutationObserver(()=>{location.href!==o&&(o=location.href,s())}).observe(document.body,{childList:!0,subtree:!0})}m();window.addEventListener("message",async o=>{if(o.origin!==window.location.origin&&!o.origin.includes("thriftshop.me"))return;const e=o.data;if(e.type==="THRIFTSHOP_STORE_CODE"){const{code:t,merchant:n}=e.payload||{};if(t&&n){console.log("📨 Received code from ThriftShop:",t,"for",n),await T(t,n);try{localStorage.setItem("thriftshop_pending_code",JSON.stringify({code:t,merchant:n,timestamp:Date.now()}))}catch{}const i=window.location.hostname.replace("www.",""),c=n.replace("www.","");(i.includes(c)||c.includes(i))&&(console.log("🎯 Already on merchant site, attempting auto-fill..."),setTimeout(()=>{m()},500))}}});chrome.runtime.onMessage.addListener((o,e,t)=>{if(o.type==="AUTO_FILL_CODE"){const{code:n}=o.payload||{};if(n){const i=l();if(i)return new y(i).applyCode(n).then(a=>{t({success:a})}).catch(a=>{console.error("Auto-fill error:",a),t({success:!1,error:a.message})}),!0;t({success:!1,error:"No promo code field found"})}}if(o.type==="DETECT_PROMO_FIELD"){const n=l();t({found:!!n})}return!1});let u=0;const b=new MutationObserver(()=>{if(u&&Date.now()-u<2e3)return;u=Date.now(),l()&&setTimeout(()=>{m()},1e3)});document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{b.observe(document.body,{childList:!0,subtree:!0})}):b.observe(document.body,{childList:!0,subtree:!0});console.log("🛍️ ThriftShop extension content script loaded");
