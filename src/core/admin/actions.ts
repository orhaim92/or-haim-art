'use server';

import { revalidatePath } from 'next/cache';
import { currentAdmin, signIn, signOut } from '@/core/auth/config';
import * as store from '@/core/content/store';
import type { Collection, Field, Media } from '@/core/content/types';
import { hasDb } from '@/core/db';
import { collection as findCollection } from '@/site/collections';

/**
 * After any change in the admin: every page shows it on the next visit, and so does the
 * sitemap (built once at deploy otherwise), so search engines hear about a new painting at once.
 */
function refreshSite() {
  revalidatePath('/', 'layout');
  revalidatePath('/sitemap.xml');
}

export type Result = { ok: true; id?: string; message: string } | { ok: false; message: string };

const NO_DB = 'מאגר הנתונים עוד לא מחובר, ולכן אי אפשר לשמור שינויים. צריך להוסיף את DATABASE_URL לקובץ ‎.env.local.';
const NO_ACCESS = 'צריך להתחבר מחדש כדי לשמור. רעננו את העמוד והתחברו.';

async function guard(key: string): Promise<{ col: Collection } | { error: Result }> {
  if (!(await currentAdmin())) return { error: { ok: false, message: NO_ACCESS } };
  const col = findCollection(key);
  if (!col) return { error: { ok: false, message: 'האזור הזה לא קיים במערכת.' } };
  if (!hasDb) return { error: { ok: false, message: NO_DB } };
  return { col };
}

const str = (v: unknown, max = 5000) => String(v ?? '').trim().slice(0, max);
const media = (v: unknown): Media | null => {
  const m = v as Media | null;
  if (!m || typeof m.url !== 'string') return null;
  if (!(m.url.startsWith('/') || m.url.startsWith('https://'))) return null;
  return { url: m.url, type: m.type === 'video' ? 'video' : 'image' };
};

/** Keeps only the fields the collection declares, each in its declared shape. */
function clean(fields: Field[], input: Record<string, unknown>): { data: Record<string, unknown>; missing?: Field } {
  const data: Record<string, unknown> = {};
  let missing: Field | undefined;
  for (const f of fields) {
    const v = input[f.name];
    let empty = false;
    switch (f.type) {
      case 'number':
        data[f.name] = v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v);
        empty = data[f.name] === null;
        break;
      case 'boolean':
        data[f.name] = !!v;
        break;
      case 'ltext':
      case 'ltextarea': {
        const l = (v ?? {}) as { he?: unknown; en?: unknown };
        data[f.name] = { he: str(l.he), en: str(l.en) };
        empty = !str(l.he);
        break;
      }
      case 'media':
        data[f.name] = media(v);
        empty = !data[f.name];
        break;
      case 'focal':
        data[f.name] = media(v);
        data.focalX = Math.max(0, Math.min(100, Number(input.focalX ?? 50)));
        data.focalY = Math.max(0, Math.min(100, Number(input.focalY ?? 50)));
        empty = !data[f.name];
        break;
      case 'reflist': {
        const ids = (Array.isArray(v) ? v : []).map((x) => str(x, 64)).filter((x) => /^[\w-]+$/.test(x));
        data[f.name] = [...new Set(ids)].slice(0, f.max ?? 50);
        empty = !(data[f.name] as string[]).length;
        break;
      }
      case 'medialist':
        data[f.name] = (Array.isArray(v) ? v : []).map(media).filter(Boolean);
        break;
      default:
        data[f.name] = str(v);
        empty = !data[f.name];
    }
    if (f.required && empty && !missing) missing = f;
  }
  return { data, missing };
}

const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

export async function saveEntry(key: string, id: string | null, input: Record<string, unknown>): Promise<Result> {
  const g = await guard(key);
  if ('error' in g) return g.error;
  const { col } = g;
  const { data, missing } = clean(col.fields, input);
  if (missing) return { ok: false, message: `חסר: ${missing.label}. מלאו את השדה ושמרו שוב.` };

  try {
    // A page address: taken from the English title when left empty, and kept unique.
    if (col.fields.some((f) => f.name === 'slug')) {
      const others = (await store.list<{ slug?: string }>(key)).filter((e) => e.id !== id).map((e) => e.data.slug);
      const en = ((data.title ?? data.name) as { en?: string } | undefined)?.en ?? '';
      let slug = slugify(String(data.slug || en)) || `item-${Date.now().toString(36)}`;
      for (let n = 2; others.includes(slug); n++) slug = `${slug.replace(/-\d+$/, '')}-${n}`;
      data.slug = slug;
    }

    if (col.singleton) {
      const [existing] = await store.list(key);
      if (existing) await store.update(key, existing.id, { ...existing.data, ...data });
      else await store.create(key, data);
      refreshSite();
      return { ok: true, message: 'השינויים נשמרו ומופיעים באתר.' };
    }

    if (id) {
      const existing = await store.get(key, id);
      if (!existing) return { ok: false, message: `ה${col.singular} לא נמצא. אולי הוא נמחק.` };
      await store.update(key, id, { ...existing.data, ...data });
      refreshSite();
      return { ok: true, id, message: 'השינויים נשמרו ומופיעים באתר.' };
    }
    const created = await store.create(key, { ...(col.defaults ?? {}), ...data }, !!col.newestFirst);
    refreshSite();
    return { ok: true, id: created.id, message: `ה${col.singular} נוסף.` };
  } catch {
    return { ok: false, message: 'השמירה לא הצליחה. בדקו את החיבור לאינטרנט ונסו שוב.' };
  }
}

export async function deleteEntry(key: string, id: string): Promise<Result> {
  const g = await guard(key);
  if ('error' in g) return g.error;
  try {
    await store.remove(key, id);
    refreshSite();
    return { ok: true, message: `ה${g.col.singular} נמחק.` };
  } catch {
    return { ok: false, message: 'המחיקה לא הצליחה. נסו שוב.' };
  }
}

export async function moveEntry(key: string, id: string, dir: -1 | 1): Promise<Result> {
  const g = await guard(key);
  if ('error' in g) return g.error;
  try {
    await store.move(key, id, dir);
    refreshSite();
    return { ok: true, message: dir < 0 ? 'עלה מקום אחד.' : 'ירד מקום אחד.' };
  } catch {
    return { ok: false, message: 'שינוי הסדר לא הצליח. נסו שוב.' };
  }
}

/** Changes one field straight from the list: a switch, or the order status. */
export async function setField(key: string, id: string, name: string, value: unknown): Promise<Result> {
  const g = await guard(key);
  if ('error' in g) return g.error;
  const field = g.col.fields.find((f) => f.name === name);
  if (!field || (field.type !== 'boolean' && field.type !== 'select')) return { ok: false, message: 'אי אפשר לשנות את השדה הזה מהרשימה.' };
  if (field.type === 'select' && !field.options?.some((o) => o.value === value)) return { ok: false, message: 'הערך שנבחר לא קיים.' };
  try {
    const existing = await store.get(key, id);
    if (!existing) return { ok: false, message: `ה${g.col.singular} לא נמצא.` };
    await store.update(key, id, { ...existing.data, [name]: field.type === 'boolean' ? !!value : value });
    refreshSite();
    const label = field.type === 'select' ? field.options?.find((o) => o.value === value)?.label : value ? 'כן' : 'לא';
    return { ok: true, message: `${field.label}: ${label}.` };
  } catch {
    return { ok: false, message: 'השינוי לא נשמר. נסו שוב.' };
  }
}

export async function login(email: string, password: string): Promise<Result> {
  if (!hasDb) return { ok: false, message: NO_DB };
  try {
    await signIn('credentials', { email, password, redirect: false });
    return { ok: true, message: 'התחברתם.' };
  } catch {
    return { ok: false, message: 'המייל או הסיסמה לא נכונים. בדקו אותם ונסו שוב. אחרי 10 ניסיונות צריך לחכות רבע שעה.' };
  }
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: '/admin/login' });
}
