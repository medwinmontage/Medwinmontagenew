'use client';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '@/components/site/Icon';
import { PushKind, askPermission, ensurePush, notificationSupport, permission } from '@/lib/pushClient';

type State = 'granted' | 'default' | 'denied' | 'unsupported' | 'ios-needs-install';

function read(): State {
  const support = notificationSupport();
  if (support === 'ios-needs-install') return 'ios-needs-install';
  const p = permission();
  return p === 'unsupported' || support === 'unsupported' ? 'unsupported' : p;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Own small dialog (not the shared Modal): this one must sit ABOVE whatever is already open — for example the "My Account"
 * panel a customer has just logged in through — and keep keyboard focus to itself while it does.
 */
function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape' && e.key !== 'Tab') return;
      e.stopImmediatePropagation(); // other dialogs underneath must not react
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); return; }
      const items = Array.from(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) || []).filter((el) => el.offsetParent !== null);
      if (items.length === 0) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1], active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (active === last || !panel.current?.contains(active))) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('keydown', onKey, true); opener?.focus?.(); };
  }, [open]);
  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div className="modal-backdrop" style={{ zIndex: 120 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className="modal-panel sm:max-w-md">
        <div className="flex justify-between items-center gap-4 px-5 sm:px-6 py-4 border-b border-line">
          <h3 id={titleId} className="font-display font-bold text-lg">{title}</h3>
          <button type="button" onClick={onClose} className="icon-btn !w-9 !h-9" aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Asks signed-in people to turn notifications on, and keeps asking while they are off.
 *
 * Browsers never let a website switch notifications on by itself, and only the person can undo a "Block" — so
 * this cannot be forced. What it does: a prompt every time the site opens while notifications are off, a banner
 * that stays on the page, and step-by-step help to re-enable them after a "Block". It also registers the browser
 * for push (so alerts arrive when the site is closed) as soon as permission is granted.
 */
export default function NotifyGate({ kinds, who, promptOnLoad = true }: { kinds: PushKind[]; who: string; promptOnLoad?: boolean }) {
  const [state, setState] = useState<State | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const key = kinds.join(',');
  const justSignedIn = useRef(false);

  // Signing in or registering always triggers the prompt (the forms announce themselves with this event).
  useEffect(() => {
    const onAuth = () => { justSignedIn.current = true; };
    window.addEventListener('mm-auth', onAuth);
    return () => window.removeEventListener('mm-auth', onAuth);
  }, []);

  const refresh = useCallback(() => {
    const s = read();
    setState(s);
    if (s === 'granted') { setOpen(false); void ensurePush(key.split(',').filter(Boolean) as PushKind[]); }
  }, [key]);

  // When someone signs in (kinds changes from empty), look at the current permission and ask if needed.
  useEffect(() => {
    if (kinds.length === 0) { setState(null); setOpen(false); return; }
    const s = read();
    setState(s);
    if (s === 'granted') { void ensurePush(kinds); return; }
    // The pop-up opens right after signing in, and once per browser session after that; in between, the banner stays on the page.
    let asked = false;
    try { asked = sessionStorage.getItem('mm-notify-asked') === '1'; sessionStorage.setItem('mm-notify-asked', '1'); } catch { /* private mode */ }
    if (justSignedIn.current || (promptOnLoad && !asked)) setOpen(true);
    justSignedIn.current = false;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Notice when permission is switched on or off in the browser's own settings.
  useEffect(() => {
    if (kinds.length === 0) return;
    const onVisible = () => { if (!document.hidden) refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', refresh);
    let status: PermissionStatus | null = null;
    try { navigator.permissions?.query({ name: 'notifications' as PermissionName }).then((s) => { status = s; s.onchange = refresh; }).catch(() => {}); } catch { /* not supported */ }
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', refresh);
      if (status) status.onchange = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, refresh]);

  async function turnOn() {
    setBusy(true);
    const result = await askPermission();
    setBusy(false);
    setState(result === 'unsupported' ? 'unsupported' : result);
    if (result === 'granted') { setOpen(false); void ensurePush(kinds); }
  }

  if (kinds.length === 0 || !state || state === 'granted') return null;
  const blocked = state === 'denied';
  const needsInstall = state === 'ios-needs-install';
  const unsupported = state === 'unsupported';

  return (
    <>
      {typeof document !== 'undefined' && createPortal(
      <div role="status" className="fixed inset-x-0 bottom-0 z-[55] px-3 pb-3 pointer-events-none sm:left-auto sm:right-2" data-testid="notify-banner">
        <div className="pointer-events-auto mx-auto sm:mx-0 max-w-md rounded-2xl border border-accent/50 shadow-glow-sm px-4 py-3 flex items-center gap-3" style={{ background: "var(--surface)", color: "var(--ink)" }}>
          <Icon name="bell" className="w-5 h-5 flex-shrink-0 text-accent" />
          <p className="text-sm flex-1"><strong>Notifications are off.</strong> {kinds.includes('admin') ? 'Turn them on to hear about new bookings, quotes and messages straight away.' : unsupported || needsInstall ? 'Turn them on to get updates about your requests.' : 'Turn them on so you do not miss updates about your requests.'}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>{blocked ? 'How to turn on' : 'Turn on'}</button>
        </div>
      </div>,
      document.body)}

      <Dialog open={open} onClose={() => setOpen(false)} title="Turn on notifications">
        <div className="flex flex-col gap-4" data-testid="notify-modal">
          <p>Hi {who}, please turn on notifications. That is how we tell you when your booking, quote or application changes — and when the team sends you a message — even when this page is closed.</p>

          {!blocked && !needsInstall && !unsupported && (
            <>
              <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={turnOn}>{busy ? 'Waiting for your answer…' : 'Turn on notifications'}</button>
              <p className="text-xs text-muted">Your browser will ask for permission — please choose <strong>Allow</strong>.</p>
            </>
          )}

          {blocked && (
            <div className="rounded-xl border border-line bg-surface-2 p-4 text-sm flex flex-col gap-2">
              <p><strong>Notifications are blocked in this browser, so updates cannot reach you.</strong> Please turn them back on:</p>
              <ol className="list-decimal pl-5 flex flex-col gap-1">
                <li>Tap the <strong>lock</strong> (or settings) icon next to the website address.</li>
                <li>Open <strong>Permissions</strong> or <strong>Site settings</strong> → <strong>Notifications</strong>.</li>
                <li>Choose <strong>Allow</strong>, then come back to this page.</li>
              </ol>
              <button type="button" className="btn btn-secondary btn-sm self-start mt-1" onClick={() => { refresh(); if (read() !== 'granted') setState('denied'); }}>I have turned them on — check again</button>
            </div>
          )}

          {needsInstall && (
            <div className="rounded-xl border border-line bg-surface-2 p-4 text-sm flex flex-col gap-2">
              <p><strong>On iPhone and iPad, notifications need the app on your Home Screen.</strong></p>
              <ol className="list-decimal pl-5 flex flex-col gap-1">
                <li>Tap the <strong>Share</strong> button in Safari.</li>
                <li>Choose <strong>Add to Home Screen</strong>.</li>
                <li>Open Medwin Montage from your Home Screen, log in, and tap <strong>Turn on notifications</strong>.</li>
              </ol>
            </div>
          )}

          {unsupported && (
            <p className="text-sm rounded-xl border border-line bg-surface-2 p-4">This browser cannot show notifications. Please use the latest Chrome, Edge, Firefox or Safari — or check your dashboard on this site for updates.</p>
          )}

          <button type="button" className="link-plain text-xs font-bold underline self-start" onClick={() => setOpen(false)}>Not now (I will be reminded)</button>
        </div>
      </Dialog>
    </>
  );
}
