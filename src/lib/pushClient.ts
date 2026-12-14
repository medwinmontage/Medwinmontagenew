// Browser-only: asks for notification permission and registers this browser for push.

export type PushKind = 'admin' | 'customer' | 'crew';
export type Support = 'ok' | 'ios-needs-install' | 'unsupported';

export function notificationSupport(): Support {
  if (typeof window === 'undefined') return 'unsupported';
  if ('Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window) return 'ok';
  // iPhones/iPads only allow notifications for a site that was added to the Home Screen.
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return ios ? 'ios-needs-install' : 'unsupported';
}

export const permission = (): NotificationPermission | 'unsupported' => (typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported');

function keyBytes(base64: string): Uint8Array {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function registration(): Promise<ServiceWorkerRegistration | null> {
  try {
    return (await navigator.serviceWorker.getRegistration('/')) || (await navigator.serviceWorker.register('/sw.js', { scope: '/' }));
  } catch { return null; }
}

/** Asks the browser for permission. Resolves with the answer. */
export async function askPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!('Notification' in window)) return 'unsupported';
  try { return await Notification.requestPermission(); } catch { return Notification.permission; }
}

/** With permission granted, makes sure this browser is registered for push for each signed-in account. Silent; returns whether push is active. */
export async function ensurePush(kinds: PushKind[]): Promise<boolean> {
  if (notificationSupport() !== 'ok' || Notification.permission !== 'granted' || kinds.length === 0) return false;
  try {
    const reg = await registration();
    if (!reg) return false;
    await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const { publicKey } = await fetch('/api/push/key', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ publicKey: null }));
      if (!publicKey) return false; // push isn't configured on the server; in-site alerts still work
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) as unknown as BufferSource });
    }
    const json = sub.toJSON();
    await Promise.all(kinds.map((kind) => fetch('/api/push/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, subscription: json }) }).catch(() => null)));
    return true;
  } catch { return false; }
}

/** Call just before logging out: this browser stops receiving that account's notifications. */
export async function detachPush(kind: PushKind): Promise<void> {
  try {
    if (notificationSupport() !== 'ok') return;
    const reg = await navigator.serviceWorker.getRegistration('/');
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return;
    await fetch('/api/push/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, endpoint: sub.endpoint }) });
  } catch { /* logging out must never wait on this */ }
}

/** Shows a system notification for something that arrived while the tab was in the background. */
export async function showLocal(title: string, body: string, url: string): Promise<void> {
  try {
    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted' || !document.hidden) return;
    const reg = 'serviceWorker' in navigator ? await registration() : null;
    const opts = { body, icon: '/icon.png', tag: `mm-${url}`, data: { url } };
    if (reg) await reg.showNotification(title, opts);
    else new Notification(title, opts);
  } catch { /* optional nicety */ }
}
