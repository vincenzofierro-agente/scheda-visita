self.addEventListener('push', function(event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = {body: event.data ? event.data.text() : ''}; }
  var title = data.title || 'Privati';
  var options = {
    body: data.body || 'Nuova notifica annunci privati',
    icon: 'icona-privati.png',
    badge: 'icona-privati.png',
    data: {url: data.url || 'privati.html'}
  };
  event.waitUntil(Promise.all([self.registration.showNotification(title, options), (self.navigator&&self.navigator.setAppBadge)?self.navigator.setAppBadge(1).catch(function(){}):Promise.resolve()]));
});
self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || 'privati.html';
  event.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(function(list) {
    for (var i = 0; i < list.length; i++) {
      if ('focus' in list[i]) { list[i].navigate(url); return list[i].focus(); }
    }
    return clients.openWindow(url);
  }));
});
