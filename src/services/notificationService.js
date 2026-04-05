// Notification Service - Push notifications

let notificationPermission = 'default';

export async function checkPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const permission = await Notification.requestPermission();
    notificationPermission = permission;
    return permission;
  } catch (error) {
    return 'denied';
  }
}

export async function showNotification(title, options = {}) {
  const { body = '', tag = '' } = options;
  
  if (notificationPermission !== 'granted') {
    const permission = await requestPermission();
    if (permission !== 'granted') return null;
  }
  
  try {
    return new Notification(title, { body, tag });
  } catch (error) {
    return null;
  }
}

export function showBanner(title, message) {
  window.dispatchEvent(new CustomEvent('nexus-notification', {
    detail: { title, message, duration: 5000 }
  }));
}

export const NOTIFICATION_TYPES = {
  POST_PUBLISHED: 'post_published',
  POST_SCHEDULED: 'post_scheduled',
  POST_FAILED: 'post_failed',
  ENGAGEMENT: 'engagement',
  SUGGESTION: 'suggestion',
  REMINDER: 'reminder'
};

export function createNotification(type, data = {}) {
  const map = {
    [NOTIFICATION_TYPES.POST_PUBLISHED]: { title: 'Post Published', message: 'Your post is live!' },
    [NOTIFICATION_TYPES.POST_SCHEDULED]: { title: 'Post Scheduled', message: `Scheduled for ${data.time || 'later'}` },
    [NOTIFICATION_TYPES.POST_FAILED]: { title: 'Post Failed', message: 'Will retry automatically' },
    [NOTIFICATION_TYPES.ENGAGEMENT]: { title: 'Engagement', message: `+${data.engagement || 0} interactions` },
    [NOTIFICATION_TYPES.SUGGESTION]: { title: 'AI Suggestion', message: data.message || 'New idea available' },
    [NOTIFICATION_TYPES.REMINDER]: { title: 'Reminder', message: data.message || 'Time to post!' }
  };
  return map[type] || map[NOTIFICATION_TYPES.SUGGESTION];
}

export function setupBackgroundSync() {
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    navigator.serviceWorker.ready.then(registration => {
      registration.sync.register('sync-queue').catch(() => {});
    });
  }
}

export function onBackgroundMessage(callback) {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', event => {
      if (event.data?.type === 'notification') {
        callback(event.data.payload);
      }
    });
  }
}