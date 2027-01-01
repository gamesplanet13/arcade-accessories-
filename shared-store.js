/* Canonical order-only game-pack labels. Product/variant identities and prices remain unchanged. */
(function(root){
'use strict';
if(root.GPGamePackLabels)return;
const text=value=>String(value??'').trim();
function selection(value,bare=false){
 const s=text(value);
 const top=/\b(?:with\s+)?top(?:\s+\d+)?\s+games\b/i.test(s)||(bare&&/(?:^|[—–|•-]\s*)top\s*$/i.test(s));
 const optional=/\b(?:with\s+)?optional\s+games\b|\bcustomer[- ]selected\s+games\b/i.test(s)||(bare&&/(?:^|[—–|•-]\s*)optional\s*$/i.test(s));
 return top===optional?'':top?'top':'optional';
}
function modeOf(item){
 const n=text(item?.name),p=text(item?.product),v=text(item?.variant),pack=text(item?.pack),typed=text(item?.gamePackMode);
 const context=[n,p,v,pack,...(Array.isArray(item?.components)?item.components.map(c=>text(c?.name)):[])].join(' ');
 // A storage or PS2 setup must actually include games; never infer mode from price or a generic accessory.
 const storage=/\b(?:usb|pen\s*drive|pendrive|hdd|ssd|game\s*drive|game[- ]loaded)\b/i.test(context)||(/\bPS2\b/i.test(context)&&/\b(?:\d+\s*(?:GB|TB)|complete\s+(?:set|setup))\b/i.test(context));
 if(!storage||/\bno\s+game\s+drive\b|\bblank\s+(?:usb|pendrive|pen\s*drive)\b|\bwithout\s+games\b/i.test(context))return '';
 const choices=[selection(v,true),selection(pack,true),selection(n),selection(p)];
 if(typed==='top'||typed==='optional')choices.unshift(typed);
 const explicit=choices.filter(Boolean);
 if(new Set(explicit).size>1)return ''; // do not guess when inconsistent data arrives
 return explicit[0]||selection(context);
}
function normalize(item){
 if(!item||typeof item!=='object')return item;
 const mode=modeOf(item);if(!mode)return item;
 const label=mode==='top'?'With Top Games':'With Optional Games';
 const product=text(item.product),variant=text(item.variant);
 let name=text(item.name)||product||'Game Drive';
 // FMCB cart rows often have only a generic product name. Preserve storage and console model too.
 if(!selection(name)&&variant&&name===product&&!name.toLowerCase().includes(variant.toLowerCase()))name+=' — '+variant;
 const pattern=mode==='top'?/\b(?:with\s+)?top(?:\s+(\d+))?\s+games\b/i:/\b(?:with\s+)?optional\s+games\b|\bcustomer[- ]selected\s+games\b/i;
 if(pattern.test(name))name=name.replace(pattern,(_,count)=>label+(mode==='top'&&count?' ('+count+' Games)':''));
 else{
   name=name.replace(mode==='top'?/\s*[—–|•-]\s*top\s*$/i:/\s*[—–|•-]\s*optional\s*$/i,'');
   name+=' — '+label;
 }
 return {...item,name,gamePackMode:mode,gamePackLabel:label,pack:text(item.pack)||label};
}
root.GPGamePackLabels={normalize,modeOf};
if(typeof module!=='undefined')module.exports=root.GPGamePackLabels;
})(typeof window!=='undefined'?window:globalThis);


/* Games Planet: one canonical cart for pages hosted on gamesplanet13.github.io.
 * A checkout URL is a one-time snapshot, not another persistent cart.
 * Reset removes cart selections only; customer order history is preserved.
 */
(function(){
'use strict';
if(window.GPSharedStore?.version===2)return;
const base='https://gamesplanet13.github.io/arcade-accessories-/';
const key='gp_shared_cart_v2',resetKey='gp_shared_cart_reset_v2';
const legacyKeys=['gp_shared_cart_v1','gp_cart','gp-unified-cart-v1','gpz_ps2_cart_v1','gp_order_summary'];
const from=(items,url)=>Array.isArray(items)?items.map(i=>{
 const q=Math.max(0,Math.min(999,Math.floor(Number(i.quantity??i.qty)||0)));
 const p=Number(i.unitPrice??i.price)||0,w=Number(i.unitWeight??i.weight)||0;
 let image=i.image||'';
 try{if(image)image=new URL(image,url||location.href).href}catch{image=''}
 return window.GPGamePackLabels.normalize({...i,name:String(i.name||i.product||'Product'),product:String(i.product||i.name||'Product'),quantity:q,unitPrice:p,lineTotal:p*q,unitWeight:w,lineWeight:w*q,image,dimensions:i.dimensions||i.size||[]});
}).filter(i=>i.quantity>0):[];
function read(){try{const o=JSON.parse(localStorage.getItem(key)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return {}}}
function save(source,items){if(!source)return read();const all=read(),rows=from(items,location.href);
 if(rows.length)all[source]={items:rows,updatedAt:Date.now()};else delete all[source];
 localStorage.setItem(key,JSON.stringify(all));window.dispatchEvent(new Event('gp-shared-cart-updated'));return all;
}
function items(){return Object.entries(read()).flatMap(([source,v])=>from(v.items||[],location.href).map(i=>({...i,storeSource:source})))}
function replaceItems(list){const next={};for(const i of from(list,location.href)){const source=i.storeSource||'catalog';(next[source]||(next[source]={items:[],updatedAt:Date.now()})).items.push(i)}localStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event('gp-shared-cart-updated'));return items()}
function reset(){localStorage.removeItem(key);for(const k of legacyKeys)localStorage.removeItem(k);
 localStorage.setItem(resetKey,String(Date.now()));
 window.dispatchEvent(new CustomEvent('gp-shared-cart-reset'));return [];
}
function capture(){
 const repo=location.pathname.split('/')[1];
 if(repo==='arcade-accessories-'&&typeof window.buildOrderSummary==='function')save('catalog',window.buildOrderSummary().items||[]);
 if(repo==='ps2fmcb'&&typeof window.gpzCartRead==='function')save('fmcb',window.gpzCartRead().map(i=>({...i,name:i.variant&&i.variant!=='PS2'?i.product+' — '+i.variant:i.product})));
 if(repo==='Gamesplanet_in'&&window.GPCheckout?.rows){
  if(typeof window.GP_STORE_EXPORT_CART==='function')
   try{save('Gamesplanet_in',window.GP_STORE_EXPORT_CART())}catch(e){console.warn('Shared store sync',e)}
 }
 return items();
}
function checkout(source,rows){
 if(source)save(source,rows);else capture();
 const list=items();if(!list.length){alert('Cart is empty / पहले प्रोडक्ट जोड़ें');return}
 const query=new URLSearchParams({source:'cart',shared:'1',storeSource:'shared',cart:JSON.stringify(list),cartAt:String(Date.now())});
 if(query.toString().length>7000)query.delete('cart'); // large carts stay in shared storage, not the URL
 location.href=base+'order-prefill.html?'+query.toString();
}
window.GPSharedStore={version:2,read,save,items,replaceItems,reset,capture,checkout};
function mountSharedCartBar(){
 // Gamesplanet_in already has a fixed mobile Cart tab and header cart.
 // A second floating dock overlaps product cards (especially when empty).
 if(location.pathname.split('/')[1]?.toLowerCase()==='gamesplanet_in')return;
 if(document.getElementById('gpSharedCartDock'))return;
 const nav=document.createElement('div');nav.id='gpSharedCartDock';
 nav.style.cssText='position:fixed;right:12px;bottom:76px;z-index:9900;background:#10253d;color:#fff;border-radius:12px;padding:9px;box-shadow:0 5px 20px #0005;display:flex;align-items:center;gap:7px;font:600 12px system-ui';
 nav.innerHTML='<button id="gpSharedView" type="button" style="border:0;background:#ccf66b;color:#10253d;border-radius:8px;padding:10px;font-weight:800;cursor:pointer">🛒 All Carts <span id="gpSharedCount">0</span> · Edit</button><button id="gpSharedReset" type="button" title="Reset every Games Planet cart" style="border:1px solid #8291a4;background:transparent;color:#fff;border-radius:8px;padding:9px;cursor:pointer">Reset</button>';
 document.body.appendChild(nav);
 const count=()=>{const n=items().reduce((total,item)=>total+(Number(item.quantity)||0),0);document.getElementById('gpSharedCount').textContent=String(n);nav.hidden=n===0;nav.style.display=n?'flex':'none'};
 nav.querySelector('#gpSharedView').onclick=()=>checkout();
 nav.querySelector('#gpSharedReset').onclick=()=>{if(confirm('Reset every Games Planet cart?')){reset();location.reload()}};
 window.addEventListener('storage',e=>{if(e.key===key)count()});
 window.addEventListener('gp-shared-cart-updated',count);
 count();
}
function start(){
 const checkoutPage=/\/order-prefill\.html$/i.test(location.pathname);
 if(checkoutPage)return; // incoming checkout snapshots are edited in their own screen
 capture();
 mountSharedCartBar();
 if(typeof window.clearCart==='function'&&!window.clearCart.gpResetWrapped){
  const previous=window.clearCart;
  const fn=function(...args){
   // Avoid double confirmation: old clearCart still handles the prompt and local UI.
   const ok=confirm('Reset ALL Games Planet carts across repositories?');
   if(!ok)return;
   reset();
   // Recreate zero-state of visible catalogue without a second prompt.
   if(location.pathname.includes('/arcade-accessories-/')){
    const products=window.products||[],state=window.state;
    if(state&&typeof state==='object')Object.keys(state).forEach(k=>state[k]=0);
    if(typeof window.render==='function')window.render();
    location.reload();
    return;
   }
   return previous.apply(this,args);
  };
  fn.gpResetWrapped=true;window.clearCart=fn;
 }
 if(typeof window.goDetails==='function'&&typeof window.buildOrderSummary==='function')
  window.goDetails=()=>checkout('catalog',window.buildOrderSummary().items);
 if(typeof window.gpzCartSave==='function'&&!window.gpzCartSave.gpSharedWrapped){
  const old=window.gpzCartSave;window.gpzCartSave=function(...args){const v=old.apply(this,args);capture();return v};
  window.gpzCartSave.gpSharedWrapped=true;
 }
 if(typeof window.gpzCartCheckout==='function')
  window.gpzCartCheckout=()=>checkout('fmcb',window.gpzCartRead?.()||[]);
 if(typeof window.gpzCartReset==='function'){
  window.gpzCartReset=()=>{if(!confirm('Reset ALL Games Planet carts?'))return;reset();location.reload()};
 }
 // Sync all tabs: reset elsewhere must immediately clear local, in-memory carts.
 window.addEventListener('storage',e=>{if(e.key===resetKey||e.key===key)location.reload()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
;(function(){if(document.querySelector('script[data-gp-shared-inventory]'))return;const s=document.createElement('script');s.dataset.gpSharedInventory='1';s.src='https://gamesplanet13.github.io/arcade-accessories-/shared-inventory-client.js?v=20261122-shared-catalog';document.head.append(s);})();
