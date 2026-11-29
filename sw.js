const CACHE_NAME="games-planet-20261129-coin-installation";
const APP_SHELL=[
  "./","./index.html","./layout-safety.css","./classic.html","./new.html","./store-navigation.js","./stock-rules.js","./stock-ui.js","./stock-checkout.js","./images/cpu-box-zebronics.png","./images/switch-pin-4-8mm.png","./configure.html","./configure.js","./configure.css","./setup-data.js","./setup-engine.js","./configured-cart.js","./configured-cart.js?v=20261129-coin-products","./images/arcade-coin-machine-black-front.png","./images/arcade-coin-machine-red-front.webp","./images/arcade-coin-machine-sky-blue-front.webp","./images/arcade-coin-machine-sky-blue-angles.webp","./images/arcade-coin-machine-switch-installation.webp","./images/arcade-coin-switch-imported-white.webp","./images/arcade-coin-switch-imported-transparent.png","./setup-checkout.js","./game-selector.html","./selector-order.js","./Simple.html","./order-prefill.html","./bigship-rate-calculator.html","./delhivery-config.js","./invoice.html","./manifest.webmanifest",
  "./assets/html2canvas.min.js",
  "./category-data.js?v=20261129-coin-installation","./stock-rules.js?v=20261123-catalog-availability","./category-pages.js?v=20261129-coin-installation","./product-gallery.js?v=20261129-coin-installation","./catalog-ad.js?v=20261123-approved-banners","./catalog-ad.css?v=20261123-approved-banners","./category-pages.css?v=20261120-product-ads",
  "./images/catalog-mascot-arcade.webp","./images/catalog-genre-arcade.webp","./images/arcade-box-mini.png","./images/arcade-box-counter.png","./images/arcade-box-full-32inch.png",
  "./games-planet-logo-transparent.png","./games-planet-icon-192.png","./games-planet-icon-512.png",
  "./NonGSTcurrentQR.jpg","./GSTcurrentQR.png","./pincode_merged_final.json"
];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(async cache=>{
    await Promise.all(APP_SHELL.map(async url=>{
      try{ await cache.add(new Request(url,{cache:"reload"})); }catch(error){ console.warn("Offline cache skipped:",url,error); }
    }));
  }).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  if(event.request.mode==="navigate"){
    event.respondWith(fetch(event.request).then(response=>{
      const copy=response.clone();
      caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy));
      return response;
    }).catch(()=>caches.match(event.request).then(cached=>cached||caches.match("./index.html"))));
    return;
  }
  event.respondWith(fetch(event.request).catch(()=>caches.match(event.request)));
});
