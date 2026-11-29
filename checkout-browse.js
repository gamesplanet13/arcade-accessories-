(function(){'use strict';
// Retain customer-entered details when returning to checkout.
const key='gp_checkout_customer_draft';let draft={};try{draft=JSON.parse(sessionStorage.getItem(key)||'{}')}catch(_){}
const fields=[...document.querySelectorAll('input,textarea,select')].filter(x=>['name','mobile','altMobile','email','address','house','landmark','pincode','state','city','postoffice','postofficeManual','buyerBusinessName','buyerGstin','buyerBillingAddress'].includes(x.id)&&!x.disabled);
fields.forEach(el=>{if(Object.hasOwn(draft,el.id)){if(el.type==='radio'||el.type==='checkbox')el.checked=!!draft[el.id];else el.value=draft[el.id]}});
fields.forEach(el=>{if(Object.hasOwn(draft,el.id))el.dispatchEvent(new Event('input',{bubbles:true}))});
function save(){const d={};fields.forEach(el=>d[el.id]=(el.type==='radio'||el.type==='checkbox')?el.checked:el.value);sessionStorage.setItem(key,JSON.stringify(d))}
document.addEventListener('input',save);document.addEventListener('change',save);window.addEventListener('pagehide',save);
})();
