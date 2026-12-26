'use server';

import { create, list } from '@/core/content/store';
import { hasDb } from '@/core/db';
import { withinLimit } from '@/core/security/limit';
import type { Lang } from '@/core/content/types';
import { cost, getArtworks, getSettings } from './content';
import { nis, t, waLink } from './dict';

export type OrderResult = { ok: true; waUrl: string; number: number | null } | { ok: false; error: 'name' | 'phone' | 'failed' };

/** These actions can be called by anyone with any input, so nothing about its shape is assumed. */
const str = (v: unknown) => (typeof v === 'string' ? v : '');

/** Saves the order and returns the WhatsApp link that carries it to the artist. */
export async function createOrder(input: { lang: Lang; name: string; phone: string; note: string; ids: string[] }): Promise<OrderResult> {
  const name = str(input?.name).trim().slice(0, 80);
  const phone = str(input?.phone).replace(/[^\d+]/g, '').slice(0, 16);
  const note = str(input?.note).trim().slice(0, 500);
  if (name.length < 2) return { ok: false, error: 'name' };
  if (phone.replace(/\D/g, '').length < 9) return { ok: false, error: 'phone' };
  const ids = Array.isArray(input.ids) ? input.ids : [];
  if (!(await withinLimit('order', 15, 60))) return { ok: false, error: 'failed' };

  try {
    const lang: Lang = input.lang === 'en' ? 'en' : 'he';
    const d = t(lang);
    // Prices come from the store, never from the browser.
    const items = (await getArtworks()).filter((a) => ids.includes(a.id) && a.originalAvailable);
    if (!items.length) return { ok: false, error: 'failed' };
    const total = items.reduce((s, a) => s + cost(a), 0);
    const lines = items.map((a) => `• ${a.title[lang] || a.title.he} (${a.dimensions} ${d.art.cm}) ${nis(cost(a))}`);

    let number: number | null = null;
    if (hasDb) {
      number = 1001 + (await list('orders')).length;
      await create(
        'orders',
        { number, status: 'pending', customerName: name, customerPhone: phone, note, total, summary: items.map((a) => a.title.he).join(', '), items: items.map((a) => ({ id: a.id, title: a.title.he, price: cost(a) })) },
        true,
      );
    }

    const text = [
      d.order.hello,
      ...lines,
      `${d.order.total}: ${nis(total)}`,
      '',
      `${d.order.name}: ${name}`,
      `${d.order.phone}: ${phone}`,
      note ? `${d.order.note}: ${note}` : null,
      number ? `${d.order.number}: ${number}` : null,
    ]
      .filter((l) => l !== null)
      .join('\n');
    const settings = await getSettings();
    return { ok: true, waUrl: waLink(settings.whatsapp, text), number };
  } catch {
    return { ok: false, error: 'failed' };
  }
}

export async function subscribe(emailRaw: string): Promise<'ok' | 'bad' | 'failed'> {
  const email = str(emailRaw).trim().toLowerCase().slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'bad';
  if (!hasDb) return 'failed';
  if (!(await withinLimit('subscribe', 10, 60))) return 'failed';
  try {
    const existing = await list<{ email?: string }>('subscribers');
    if (!existing.some((e) => e.data.email === email)) await create('subscribers', { email }, true);
    return 'ok';
  } catch {
    return 'failed';
  }
}

export type ReviewResult = 'ok' | 'name' | 'text' | 'rating' | 'preview' | 'failed';

/**
 * A visitor's review. It is saved switched off: it appears on the site only after the artist
 * turns it on in the admin, so nothing a stranger writes goes live by itself.
 * `website` is a hidden field people never see; bots fill it in, and those reviews are dropped.
 */
export async function submitReview(input: { name: string; text: string; rating: number; website?: string }): Promise<ReviewResult> {
  const name = str(input?.name).trim().replace(/\s+/g, ' ').slice(0, 60);
  const text = str(input?.text).trim().slice(0, 800);
  const rating = Math.round(Number(input.rating));
  if (input.website) return 'ok';
  if (name.length < 2) return 'name';
  if (text.length < 8) return 'text';
  if (!(rating >= 1 && rating <= 5)) return 'rating';
  // Preview mode (no database): say so, rather than a vague failure.
  if (!hasDb) return 'preview';
  if (!(await withinLimit('review', 5, 60))) return 'failed';
  try {
    await create('reviews', { name, text: { he: text, en: text }, rating: String(rating), active: false, fromSite: true });
    return 'ok';
  } catch {
    return 'failed';
  }
}
