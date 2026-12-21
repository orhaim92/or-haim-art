'use client';

import Image from 'next/image';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Lang } from '@/core/content/types';
import { createOrder } from '../actions';
import { nis, t } from '../dict';

export interface CartItem { id: string; title: string; dimensions: string; price: number; image?: string }

interface CartState {
  ids: string[];
  items: CartItem[];
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
}
const Ctx = createContext<CartState | null>(null);
const KEY = 'ohs-cart';

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('CartProvider is missing');
  return c;
}

/** `catalog` is every painting that can be bought right now. Anything else falls out of the cart. */
export function CartProvider({ catalog, children }: { catalog: CartItem[]; children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { setIds(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { /* storage unavailable */ }
  }, []);
  const store = useCallback((next: string[]) => {
    setIds(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  }, []);

  const items = useMemo(() => ids.map((id) => catalog.find((c) => c.id === id)).filter((x): x is CartItem => !!x), [ids, catalog]);
  const value: CartState = {
    ids: items.map((i) => i.id),
    items,
    open,
    setOpen,
    add: (id) => { if (!ids.includes(id)) store([...ids, id]); setOpen(true); },
    remove: (id) => store(ids.filter((i) => i !== id)),
    clear: () => store([]),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function CartButton({ lang }: { lang: Lang }) {
  const { items, setOpen } = useCart();
  return (
    <button type="button" onClick={() => setOpen(true)} aria-label={`${t(lang).cart.button} (${items.length})`} title={t(lang).cart.button} className="relative grid h-[46px] w-[46px] place-items-center text-ink hover:text-white">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.5 3.5h2.6l2.3 11.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2l1.5-7.3H6" />
        <circle cx="9.5" cy="19.8" r="1.3" />
        <circle cx="17.5" cy="19.8" r="1.3" />
      </svg>
      {items.length > 0 && <span aria-hidden="true" className="absolute end-0 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[12px] font-bold text-black">{items.length}</span>}
    </button>
  );
}

export function AddToCart({ lang, id }: { lang: Lang; id: string }) {
  const { ids, add } = useCart();
  const inCart = ids.includes(id);
  return (
    <button type="button" className="btn w-full" disabled={inCart} onClick={() => add(id)}>
      {inCart ? t(lang).art.inCart : t(lang).art.add}
    </button>
  );
}

export function CartDrawer({ lang }: { lang: Lang }) {
  const d = t(lang).cart;
  const { items, open, setOpen, remove, clear } = useCart();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
  const total = items.reduce((s, i) => s + i.price, 0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await createOrder({ lang, name, phone, note, ids: items.map((i) => i.id) });
    setBusy(false);
    if (!res.ok) {
      setError(res.error === 'name' ? d.needName : res.error === 'phone' ? d.needPhone : d.failed);
      return;
    }
    setSent(res.waUrl);
    clear();
    window.open(res.waUrl, '_blank', 'noopener');
  }

  return (
    <>
      <div onClick={() => setOpen(false)} className={`fixed inset-0 z-40 bg-black/60 transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />
      <aside
        aria-label={d.title}
        aria-hidden={!open}
        className={`fixed inset-y-0 end-0 z-50 flex w-full max-w-[460px] flex-col bg-wall transition-transform duration-300 ${open ? 'translate-x-0' : 'ltr:translate-x-full rtl:-translate-x-full'}`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="serif text-[32px]">{d.title}</h2>
          <button type="button" aria-label={d.close} onClick={() => setOpen(false)} className="h-[46px] w-[46px] border-[1.5px] border-line text-[22px]">×</button>
        </div>

        <div className="flex-1 overflow-auto px-6">
          {sent ? (
            <a href={sent} target="_blank" rel="noopener" className="my-8 block bg-green/10 p-5 font-bold text-green">{d.done}</a>
          ) : items.length === 0 ? (
            <p className="py-12 text-center text-mute">{d.empty}</p>
          ) : (
            items.map((i) => (
              <div key={i.id} className="grid grid-cols-[76px_minmax(0,1fr)_auto] items-center gap-3.5 border-b border-line py-4">
                <div className="relative h-[94px] w-[76px] bg-mat">{i.image && <Image src={i.image} alt="" fill sizes="76px" className="object-cover" />}</div>
                <div>
                  <h3 className="serif text-[21px]">{i.title}</h3>
                  <div className="text-[15px] text-mute">{i.dimensions}</div>
                  <button type="button" onClick={() => remove(i.id)} className="min-h-9 text-[15px] text-mute underline">{d.remove}</button>
                </div>
                <b>{nis(i.price)}</b>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && !sent && (
          <form onSubmit={send} className="grid gap-3 border-t border-line px-6 py-5">
            <div className="serif flex justify-between text-[28px]"><span>{d.total}</span><span>{nis(total)}</span></div>
            <label className="grid gap-1 text-[15px] font-semibold text-mute">{d.name}<input id="cart-name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
            <label className="grid gap-1 text-[15px] font-semibold text-mute">{d.phone}<input id="cart-phone" className="field" type="tel" inputMode="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" /></label>
            <label className="grid gap-1 text-[15px] font-semibold text-mute">{d.note}<input id="cart-note" className="field" value={note} onChange={(e) => setNote(e.target.value)} /></label>
            {error && <p role="alert" className="bg-sale/10 p-3 font-semibold text-sale">{error}</p>}
            <button className="btn" disabled={busy}>{busy ? d.sending : d.send}</button>
            <p className="text-[15px] text-mute">{d.hint}</p>
          </form>
        )}
      </aside>
    </>
  );
}
