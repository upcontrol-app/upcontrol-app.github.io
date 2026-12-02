importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({"apiKey": "AIzaSyAzfK_pZO6-kQB60YVA_8Tfc4tGYvnZsBE", "authDomain": "metabolicontrol-app.firebaseapp.com", "projectId": "metabolicontrol-app", "storageBucket": "metabolicontrol-app.firebasestorage.app", "messagingSenderId": "823916998288", "appId": "1:823916998288:web:7b8b75c460283b5ed2b215"});
var messaging = firebase.messaging();
// se il server manda solo "data", mostro io la notifica
messaging.onBackgroundMessage(function (m) {
  if (m.notification) return;
  var d = m.data || {};
  self.registration.showNotification(d.titolo || 'Il tuo menù', { body: d.testo || '', icon: 'icona-192.png', badge: 'icona-192.png', data: { link: d.link || '' } });
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var link = (e.notification.data && (e.notification.data.link || (e.notification.data.FCM_MSG && e.notification.data.FCM_MSG.data && e.notification.data.FCM_MSG.data.link))) || '/';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) if (l[i].url.indexOf(link.split('#')[0]) === 0 && 'focus' in l[i]) return l[i].focus();
    return clients.openWindow(link);
  }));
});
