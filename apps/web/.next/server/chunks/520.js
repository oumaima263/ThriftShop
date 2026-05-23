"use strict";exports.id=520,exports.ids=[520],exports.modules={9744:(e,t,o)=>{async function n(e){let{trackingUrl:t,merchantDomain:o,codeElement:n}=e,s="false"!==localStorage.getItem("supportThriftShop"),i="false"!==localStorage.getItem("affiliateAutoSupport");if(!s&&!i){console.log("\uD83D\uDEAB User disabled affiliate support");return}let c=window.location.hostname.replace("www.","");if((c===o||c.includes(o))&&i&&await a(t,o)){console.log("✅ Using Natural Integration (Alternative 3)");return}console.log("⚠️ Natural Integration not available, using Contextual Message (Alternative 4)"),function(e){let{trackingUrl:t,codeElement:o}=e;if(document.getElementById(`affiliate-message-${e.codeId}`))return;let n=document.createElement("div");n.id=`affiliate-message-${e.codeId}`,n.className="thriftshop-contextual-message",n.innerHTML=`
    <div class="thriftshop-message-content">
      <span class="thriftshop-message-icon">💚</span>
      <div class="thriftshop-message-text">
        <strong>Soutenez ThriftShop</strong>
        <span class="thriftshop-message-subtitle">
          en passant par notre lien affili\xe9, aucun changement pour vous
        </span>
      </div>
      <a href="${t}" target="_blank" class="thriftshop-message-link" rel="noopener">
        Finaliser ici
      </a>
      <button class="thriftshop-message-close" aria-label="Fermer">\xd7</button>
    </div>
  `,n.style.cssText=`
    margin-top: 12px;
    padding: 12px 16px;
    background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
    border-left: 4px solid #8B5CF6;
    border-radius: 8px;
    font-size: 14px;
    color: #1e40af;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    animation: slideDown 0.3s ease;
  `,o.insertAdjacentElement("afterend",n);let a=n.querySelector(".thriftshop-message-close");a?.addEventListener("click",()=>{n.style.animation="slideUp 0.3s ease",setTimeout(()=>n.remove(),300)}),setTimeout(()=>{n.parentElement&&(n.style.animation="slideUp 0.3s ease",setTimeout(()=>n.remove(),300))},3e4)}(e)}async function a(e,t){try{let t=s();if(0===t.length)return console.log("⚠️ No checkout buttons found"),!1;return console.log(`✅ Found ${t.length} checkout button(s), intercepting...`),t.forEach(t=>{i(t,e)}),function(e){new MutationObserver(()=>{s().forEach(t=>{"true"!==t.dataset.thriftshopIntercepted&&i(t,e)})}).observe(document.body,{childList:!0,subtree:!0})}(e),!0}catch(e){return console.error("❌ Error in Natural Integration:",e),!1}}function s(){let e=[];return['button[class*="checkout"]','button[class*="check-out"]','button[class*="pay"]','button[class*="continue"]','button[class*="proceed"]','button[class*="place-order"]','button[class*="finalize"]','button[class*="complete"]',"#checkout","#checkout-button","#pay-button","#continue-button","#place-order",'[data-testid*="checkout"]','[data-cy*="checkout"]','[aria-label*="checkout" i]','a[href*="checkout"]','a[href*="payment"]'].forEach(t=>{try{document.querySelectorAll(t).forEach(o=>{let n=o.textContent?.toLowerCase()||"";(n.includes("checkout")||n.includes("pay")||n.includes("continue")||n.includes("proceed")||n.includes("place order")||n.includes("finalize")||t.includes("checkout")||t.includes("pay"))&&e.push(o)})}catch(e){}}),Array.from(new Set(e))}function i(e,t){if("true"===e.dataset.thriftshopIntercepted)return;e.dataset.thriftshopIntercepted="true";let o=e.onclick,n=e.href,a=async a=>{a.preventDefault(),a.stopPropagation(),a.stopImmediatePropagation(),console.log("\uD83D\uDD04 Depositing affiliate cookie via invisible window...");let s=window.open(t,"_blank","width=1,height=1,left=-1000,top=-1000");if(await new Promise(e=>setTimeout(e,1e3)),s?.close(),console.log("✅ Affiliate cookie deposited, continuing with checkout..."),o)o.call(e,a);else if(n)window.location.href=n;else{let t=new MouseEvent("click",{bubbles:!0,cancelable:!0,view:window});e.dispatchEvent(t)}};e.addEventListener("click",a,{capture:!0}),"A"===e.tagName&&n&&(e.href="javascript:void(0)",e.addEventListener("click",a))}o.d(t,{guaranteeAffiliateCookie:()=>n})}};