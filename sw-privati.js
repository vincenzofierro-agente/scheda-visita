var DB_NAME='privati-notifiche',STORE='notifiche';
function openDb(){return new Promise(function(res,rej){var r=indexedDB.open(DB_NAME,1);r.onupgradeneeded=function(){r.result.createObjectStore(STORE,{keyPath:'id',autoIncrement:true});};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)};});}
function saveNotif(n){return openDb().then(function(db){return new Promise(function(res,rej){var tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).add(n);tx.oncomplete=function(){res()};tx.onerror=function(){rej(tx.error)};});});}
function countUnread(){return openDb().then(function(db){return new Promise(function(res){var c=0,req=db.transaction(STORE,'readonly').objectStore(STORE).openCursor();req.onsuccess=function(){var cur=req.result;if(cur){if(!cur.value.letta)c++;cur.continue();}else res(c);};req.onerror=function(){res(0)};});}).catch(function(){return 0});}
self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('push',function(event){
  var data={};
  try{data=event.data?event.data.json():{};}catch(e){data={body:event.data?event.data.text():''};}
  var annuncioId=(data.annuncioId!=null?data.annuncioId:(data.id!=null?data.id:null));
  var url=data.url||('privati.html'+(annuncioId!=null?'?annuncio='+encodeURIComponent(annuncioId):''));
  var n={titolo:data.title||'Privati',testo:data.body||'Nuova notifica annunci privati',data:new Date().toISOString(),url:url,annuncioId:annuncioId,letta:false};
  event.waitUntil(saveNotif(n).catch(function(){}).then(countUnread).then(function(unread){
    var jobs=[self.registration.showNotification(n.titolo,{body:n.testo,icon:'icona-privati.png',badge:'icona-privati.png',data:{url:url,annuncioId:annuncioId}})];
    if(self.navigator&&self.navigator.setAppBadge)jobs.push(self.navigator.setAppBadge(unread||1).catch(function(){}));
    return Promise.all(jobs);
  }));
});
self.addEventListener('notificationclick',function(event){
  event.notification.close();
  var d=event.notification.data||{};
  var url=d.url||('privati.html'+(d.annuncioId!=null?'?annuncio='+encodeURIComponent(d.annuncioId):''));
  var abs=new URL(url,self.registration.scope).href;
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){if('focus' in list[i]){list[i].navigate(abs);return list[i].focus();}}
    return clients.openWindow(abs);
  }));
});
