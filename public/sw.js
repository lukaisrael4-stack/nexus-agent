// Service Worker for offline PWA
const CACHE_NAME = 'nexus-agent-v3';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// Fetch event
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip cross-origin requests
  if (url.origin !== location.origin) {
    return;
  }
  
  // Network first for API calls
  if (url.pathname.includes('/api/') || url.hostname.includes('puter')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }
  
  // Cache first for static assets
  event.respondWith(
    caches.match(request).then((response) => {
      if (response) {
        return response;
      }
      
      return fetch(request).then((response) => {
        if (!response || response.status !== 200) {
          return response;
        }
        
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        return response;
      });
    })
  );
});

// Background sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-queue') {
    event.waitUntil(syncQueue());
  }
});

async function syncQueue() {
  // Sync queued posts when online
  const queue = await getQueueFromStorage();
  if (!queue.length) return;
  
  for (const item of queue) {
    if (item.status === 'pending') {
      // Try to post
      try {
        const result = await postToBackend(item);
        if (result.success) {
          await removeFromQueue(item.id);
        }
      } catch (e) {
        console.log('Sync failed, will retry');
      }
    }
  }
}

// Helper functions for queue
async function getQueueFromStorage() {
  // Simple localStorage access
  if (typeof localStorage === 'undefined') return [];
  const data = localStorage.getItem('queue');
  return data ? JSON.parse(data) : [];
}

async function removeFromQueue(id) {
  const queue = await getQueueFromStorage();
  const filtered = queue.filter(q => q.id !== id);
  localStorage.setItem('queue', JSON.stringify(filtered));
}

async function postToBackend(item) {
  // Placeholder for actual API
  return { success: true };
}

// Push notifications
self.addEventListener('push', (event) => {
  const data = event.data?.json() || {};
  
  const options = {
    body: data.body || 'New update from NEXUS AGENT',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [100, 50, 100],
    actions: [
      { action: 'open', title: 'Open' },
      { action: 'dismiss', title: 'Dismiss' }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'NEXUS AGENT', options)
  )
);

// Notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'open') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});