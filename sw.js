// Read only the existing local character avatar; no server upload.
async function callIcon(id){
 if(!id)return null;
 let db;
 try{
  db=await new Promise((resolve,reject)=>{const r=indexedDB.open('oneirometry-data');r.onupgradeneeded=()=>{r.transaction.abort();};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  const state=await new Promise((resolve,reject)=>{const r=db.transaction('state','readonly').objectStore('state').get('main');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  const img=state?.chars?.find(c=>String(c.id)===id)?.image;
  return typeof img==='string'&&/^data:image\/(png|jpeg|webp|gif);base64,/i.test(img)?img:null;
 }catch{return null;}finally{db?.close();}
}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data?.json()||{}}catch{};let url=self.registration.scope;try{const u=new URL(d.url,url);if(u.origin===new URL(url).origin&&u.pathname===new URL(url).pathname)url=u.href}catch{};e.waitUntil((async()=>{const fallback=new URL('icon.png',self.registration.scope).href;const icon=await callIcon(new URL(url).searchParams.get('call'));const options={body:String(d.body||'夢界の声掛け'),icon:icon||fallback,data:{url}};try{await self.registration.showNotification(String(d.title||'Oneirometry'),options);}catch(err){if(!icon)throw err;await self.registration.showNotification(String(d.title||'Oneirometry'),{...options,icon:fallback});}})());});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const url=e.notification.data?.url||self.registration.scope;const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});const c=clients.find(c=>c.url.startsWith(self.registration.scope));if(c){await c.focus();const id=new URL(url).searchParams.get('call');if(id)c.postMessage({type:'dream-call',id});return;}return self.clients.openWindow(url)})());});
