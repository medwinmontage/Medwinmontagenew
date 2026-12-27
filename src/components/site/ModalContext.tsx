'use client';
import { createContext, useContext, useMemo, useState, ReactNode } from 'react';

/** What the booking form already knows when it opens, e.g. from a Coimbatore page or the SEO page. */
export type BookPreset = { mode?: 'event' | 'service'; eventType?: string; service?: string; place?: string };
type ModalState = { book: BookPreset | null; waitlist: boolean; quote: boolean; account: boolean; offer: boolean };
type ModalApi = {
  state: ModalState;
  openBook: (preset?: BookPreset) => void; closeBook: () => void;
  openWaitlist: () => void; closeWaitlist: () => void;
  openQuote: () => void; closeQuote: () => void;
  openAccount: () => void; closeAccount: () => void;
  openOffer: () => void; closeOffer: () => void;
};

const Ctx = createContext<ModalApi | null>(null);

export function ModalProvider({ children }: { children: ReactNode }) {
  // Everything starts closed, including the offer, which only opens when a visitor asks for it.
  const [state, setState] = useState<ModalState>({ book: null, waitlist: false, quote: false, account: false, offer: false });
  const api = useMemo(() => {
    const set = (patch: Partial<ModalState>) => () => setState((s) => ({ ...s, ...patch }));
    return {
      openBook: (preset?: BookPreset) => setState((s) => ({ ...s, offer: false, book: preset ?? {} })), closeBook: set({ book: null }),
      openWaitlist: set({ offer: false, waitlist: true }), closeWaitlist: set({ waitlist: false }),
      openQuote: set({ quote: true }), closeQuote: set({ quote: false }),
      openAccount: set({ account: true }), closeAccount: set({ account: false }),
      openOffer: set({ offer: true }), closeOffer: set({ offer: false }),
    };
  }, []);
  const value = useMemo(() => ({ state, ...api }), [state, api]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useModals() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useModals must be used within <ModalProvider>');
  return ctx;
}
