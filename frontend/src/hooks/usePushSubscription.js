import { useEffect } from 'react';
import api from '../api';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}

export default function usePushSubscription(user) {
  useEffect(() => {
    if (!user || !('serviceWorker' in navigator) || !('PushManager' in window)) return;

    async function subscribe() {
      try {
        // Wait for SW to be ready with a timeout
        const reg = await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((_, reject) => setTimeout(() => reject(new Error('SW timeout')), 10000)),
        ]);

        if (Notification.permission === 'denied') return;
        if (Notification.permission === 'default') {
          const perm = await Notification.requestPermission();
          if (perm !== 'granted') return;
        }

        const { data } = await api.get('/notifications/vapid-key');
        if (!data.publicKey) return;

        // Always re-subscribe to ensure fresh subscription is saved
        let sub = await reg.pushManager.getSubscription();
        if (sub) await sub.unsubscribe();
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(data.publicKey),
        });
        await api.post('/notifications/push-subscribe', { subscription: sub.toJSON() });
      } catch (err) {
        console.error('[Push] subscription failed:', err);
      }
    }

    subscribe();
  }, [user?._id]);
}
