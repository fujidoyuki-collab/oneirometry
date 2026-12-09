self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data?.json()||{}}catch{};e.waitUntil(self.registration.showNotification(String(d.title||'Oneirometry'),{body:String(d.body||'夢界の声掛け'),icon:'./icon.png',data:{url:self.registration.scope}}));});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const url=self.registration.scope;const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});const c=clients.find(c=>c.url.startsWith(url));if(c)return c.focus();return self.clients.openWindow(url)})());});
