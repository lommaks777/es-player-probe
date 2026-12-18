// Офлайн-режим пробы: сама страница кэшируется при первом открытии, запись — по кнопке «Сохранить».
const SHELL = 'es-shell-v1';
const AUDIO = 'es-audio-v1';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(['./', './index.html', './manifest.json'])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;           // скрипт Telegram и прочее — из сети
  if (url.pathname.endsWith('.mp3')) {
    e.respondWith(caches.open(AUDIO).then((c) => c.match(url.pathname.split('/').pop()))
      .then((hit) => hit || fetch(e.request)));
    return;
  }
  e.respondWith(fetch(e.request).then((r) => {           // сеть в приоритете, без сети — из кэша
    const copy = r.clone();
    caches.open(SHELL).then((c) => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html'))));
});
