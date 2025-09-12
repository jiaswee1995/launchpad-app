self.addEventListener('install', event => {
    console.log('[SW] Installing...');
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    console.log('[SW] Activated!');
    self.clients.claim();
});

self.addEventListener('fetch', event => {
    // 可以拦截请求，这里啥都不做就是默认通过
});

self.addEventListener('push', function (event) {
    const data = event.data?.json() || {}
    const title = data.title || '你有新通知'
    const options = {
        body: data.body || '内容',
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
    }

    event.waitUntil(
        self.registration.showNotification(title, options)
    )
})
