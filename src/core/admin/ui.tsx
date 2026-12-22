'use client';

import { upload } from '@vercel/blob/client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState, useTransition } from 'react';
import type { Badge, Field, Media } from '@/core/content/types';
import { deleteEntry, login, moveEntry, saveEntry, setField, type Result } from './actions';

/* ------------------------------------------------------------------ shared */

const TONE: Record<Badge['tone'], string> = {
  green: 'bg-[#e6eee7] text-green',
  red: 'bg-[#f9e6e1] text-sale',
  blue: 'bg-[#e4eefa] text-[#1e5aa8]',
  gold: 'bg-[#fbf3dd] text-[#7a5a12]',
  gray: 'bg-[#eee] text-[#555]',
};
const btn = 'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-5 font-bold whitespace-nowrap disabled:opacity-50';
const primary = `${btn} border-green bg-green text-white`;
const ghost = `${btn} border-line bg-white text-ink`;
const danger = `${btn} border-[#e6bdb4] bg-white text-sale`;
const input = 'min-h-[50px] w-full rounded-xl border border-line bg-white px-3.5';

function useToast() {
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = (r: Result) => {
    setMsg({ text: r.message, bad: !r.ok });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), r.ok ? 3000 : 7000);
  };
  const node = msg ? (
    <div role="status" className={`fixed bottom-6 start-1/2 z-50 max-w-[92vw] rounded-xl px-6 py-3.5 font-bold text-white shadow-lg ltr:-translate-x-1/2 rtl:translate-x-1/2 ${msg.bad ? 'bg-sale' : 'bg-ink'}`}>
      {msg.text}
    </div>
  ) : null;
  return { show, node };
}

function Thumb({ m, size = 84 }: { m?: Media; size?: number }) {
  const style = { width: size, height: Math.round(size * 1.18) };
  if (!m) return <div style={style} className="flex-none rounded-lg bg-mat" />;
  if (m.type === 'video') return <div style={style} className="grid flex-none place-items-center rounded-lg bg-ink text-2xl text-white">▶</div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={m.url} alt="" style={style} className="flex-none rounded-lg bg-mat object-cover" />;
}

/* -------------------------------------------------------------------- list */

export interface Row {
  id: string;
  title: string;
  subtitle: string;
  thumb?: Media;
  hasThumb: boolean;
  badges: Badge[];
  quick: { name: string; label: string; value: boolean }[];
  select?: { name: string; value: string; options: { value: string; label: string }[] };
}

export function EntryList(p: {
  collection: string; singular: string; rows: Row[]; sortable: boolean; canCreate: boolean; canExport: boolean;
  searchPlaceholder?: string; emptyText: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [pending, start] = useTransition();
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? p.rows.filter((r) => `${r.title} ${r.subtitle}`.toLowerCase().includes(s)) : p.rows;
  }, [q, p.rows]);
  const run = (fn: () => Promise<Result>) => start(async () => { const r = await fn(); toast.show(r); if (r.ok) router.refresh(); });

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {p.searchPlaceholder && (
          <input id="admin-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={p.searchPlaceholder} aria-label={p.searchPlaceholder} className="min-h-[54px] min-w-0 flex-1 basis-[280px] rounded-2xl border border-line bg-white px-4 text-lg" />
        )}
        {p.canExport && <a href={`/api/admin/export/${p.collection}`} className={ghost}>הורדה לאקסל</a>}
        {p.canCreate && <Link href={`/admin/${p.collection}/new`} className={`${primary} ms-auto`}>הוספת {p.singular}</Link>}
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {rows.length === 0 ? (
          <p className="px-6 py-12 text-center text-mute">{q ? `לא נמצא דבר שמתאים ל"${q}". בדקו את האיות.` : p.emptyText}</p>
        ) : (
          rows.map((r, i) => (
            <div key={r.id} className="grid items-center gap-4 border-t border-line px-4 py-3.5 first:border-t-0 md:grid-cols-[auto_minmax(0,1fr)_auto]">
              {r.hasThumb ? <Thumb m={r.thumb} /> : <span className="hidden md:block" />}
              <div className="min-w-0">
                <b className="block truncate text-xl">{r.title}</b>
                <span className="line-clamp-2 text-[15px] text-mute">{r.subtitle}</span>
                {r.badges.length > 0 && (
                  <span className="mt-1.5 flex flex-wrap gap-1.5">{r.badges.map((b) => <span key={b.text} className={`rounded-full px-3 py-0.5 text-sm font-bold ${TONE[b.tone]}`}>{b.text}</span>)}</span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                {r.select && (
                  <select aria-label={`מצב: ${r.title}`} value={r.select.value} disabled={pending} onChange={(e) => run(() => setField(p.collection, r.id, r.select!.name, e.target.value))} className="min-h-[46px] rounded-xl border border-line bg-white px-3">
                    {r.select.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                )}
                {r.quick.map((k) => (
                  <button key={k.name} type="button" aria-pressed={k.value} disabled={pending} onClick={() => run(() => setField(p.collection, r.id, k.name, !k.value))}
                    className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl border px-3 text-[15px] font-semibold ${k.value ? 'border-green bg-[#e6eee7] text-green' : 'border-line bg-white'}`}>
                    <span className={`grid h-[18px] w-[18px] place-items-center rounded-[5px] border-2 text-[12px] leading-none ${k.value ? 'border-green bg-green text-white' : 'border-mute'}`}>{k.value ? '✓' : ''}</span>
                    {k.label}
                  </button>
                ))}
                {p.sortable && !q && (
                  <>
                    <button type="button" aria-label={`להעלות את ${r.title}`} disabled={pending || i === 0} onClick={() => run(() => moveEntry(p.collection, r.id, -1))} className="h-[46px] w-[46px] rounded-xl border border-line bg-white text-lg disabled:opacity-30">↑</button>
                    <button type="button" aria-label={`להוריד את ${r.title}`} disabled={pending || i === rows.length - 1} onClick={() => run(() => moveEntry(p.collection, r.id, 1))} className="h-[46px] w-[46px] rounded-xl border border-line bg-white text-lg disabled:opacity-30">↓</button>
                  </>
                )}
                <Link href={`/admin/${p.collection}/${r.id}`} className={`${primary} min-h-[46px] px-4`}>עריכה</Link>
              </div>
            </div>
          ))
        )}
      </div>
      {toast.node}
    </>
  );
}

/* ------------------------------------------------------------------- media */

/** Large photos are scaled down in the browser first, so uploads stay quick on a phone. */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size < 1_500_000) return file;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob | null = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.86));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

function Uploader({ onDone, imageOnly, multiple, ready, label }: { onDone: (m: Media[]) => void; imageOnly?: boolean; multiple?: boolean; ready: boolean; label: string }) {
  const [state, setState] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  async function pick(files: FileList | null) {
    if (!files?.length) return;
    const out: Media[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        setState(files.length > 1 ? `מעלה ${i + 1} מתוך ${files.length}…` : 'מעלה…');
        const f = await shrink(files[i]);
        const safe = f.name.replace(/[^\w.-]+/g, '-').toLowerCase() || 'file';
        const blob = await upload(`media/${safe}`, f, { access: 'public', handleUploadUrl: '/api/admin/upload' });
        out.push({ url: blob.url, type: f.type.startsWith('video/') ? 'video' : 'image' });
      }
      setState('');
    } catch {
      setState('ההעלאה לא הצליחה. בדקו את החיבור לאינטרנט ונסו שוב. אם הקובץ הוא סרטון, ודאו שהוא mp4, webm או mov.');
    }
    if (out.length) onDone(out);
    if (ref.current) ref.current.value = '';
  }
  if (!ready) return <p className="rounded-xl border border-[#ead9a6] bg-[#fbf3dd] p-3.5 text-[15px]">אחסון הקבצים עוד לא מחובר, ולכן אי אפשר להעלות. צריך להוסיף את BLOB_READ_WRITE_TOKEN לקובץ ‎.env.local.</p>;
  return (
    <div className="grid gap-2">
      <label className="grid min-h-[110px] w-full max-w-[260px] cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line bg-white p-3 text-center font-bold text-mute">
        {state && !state.startsWith('ההעלאה') ? state : `+ ${label}`}
        <input ref={ref} type="file" hidden multiple={multiple} accept={imageOnly ? 'image/*' : 'image/*,video/mp4,video/webm,video/quicktime'} onChange={(e) => pick(e.target.files)} />
      </label>
      {state.startsWith('ההעלאה') && <p role="alert" className="font-semibold text-sale">{state}</p>}
    </div>
  );
}

/* -------------------------------------------------------------------- form */

type Data = Record<string, unknown>;
/** One entry of another collection, offered as a choice in a 'ref' or 'reflist' field. */
export type RefOption = { value: string; label: string; thumb?: Media; note?: string };

export function EntryForm(p: {
  collection: string; singular: string; id: string | null; singleton: boolean; fields: Field[];
  refOptions: Record<string, RefOption[]>; initial: Data; storageReady: boolean; canDelete: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [data, setData] = useState<Data>(p.initial);
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const set = (name: string, value: unknown) => setData((d) => ({ ...d, [name]: value }));
  const back = `/admin/${p.collection}`;

  const groups = useMemo(() => {
    const out: { name: string; fields: Field[] }[] = [];
    for (const f of p.fields) {
      const g = f.group ?? '';
      const last = out[out.length - 1];
      if (last && last.name === g) last.fields.push(f);
      else out.push({ name: g, fields: [f] });
    }
    return out;
  }, [p.fields]);

  function save() {
    start(async () => {
      const r = await saveEntry(p.collection, p.id, data);
      toast.show(r);
      if (r.ok && !p.id && r.id && !p.singleton) router.replace(`/admin/${p.collection}/${r.id}`);
      else if (r.ok) router.refresh();
    });
  }
  function del() {
    start(async () => {
      const r = await deleteEntry(p.collection, p.id!);
      toast.show(r);
      if (r.ok) router.push(back);
    });
  }

  const control = (f: Field) => {
    const id = `f-${f.name}`;
    const v = data[f.name];
    switch (f.type) {
      case 'textarea':
        return <textarea id={id} className={`${input} min-h-[120px] py-3 leading-normal`} value={String(v ?? '')} onChange={(e) => set(f.name, e.target.value)} />;
      case 'number':
        return <input id={id} type="number" inputMode="decimal" dir="ltr" className={`${input} text-end`} value={v === null || v === undefined ? '' : String(v)} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} />;
      case 'boolean':
        return (
          <button id={id} type="button" role="switch" aria-checked={!!v} onClick={() => set(f.name, !v)} className={`relative h-[34px] w-[62px] rounded-full transition-colors ${v ? 'bg-green' : 'bg-[#c9cfc8]'}`}>
            <span className={`absolute top-[4px] h-[26px] w-[26px] rounded-full bg-white transition-all ${v ? 'start-[32px]' : 'start-[4px]'}`} />
          </button>
        );
      case 'select':
      case 'ref': {
        const options = f.type === 'ref' ? p.refOptions[f.name] ?? [] : f.options ?? [];
        return (
          <select id={id} className={input} value={String(v ?? '')} onChange={(e) => set(f.name, e.target.value)}>
            {f.type === 'ref' && <option value="">בלי {f.label}</option>}
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        );
      }
      case 'ltext':
      case 'ltextarea': {
        const l = (v ?? { he: '', en: '' }) as { he: string; en: string };
        const Tag = f.type === 'ltext' ? 'input' : 'textarea';
        const cls = f.type === 'ltext' ? input : `${input} min-h-[130px] py-3 leading-normal`;
        return (
          <div className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold text-mute">עברית<Tag id={id} dir="rtl" className={cls} value={l.he ?? ''} onChange={(e) => set(f.name, { ...l, he: e.target.value })} /></label>
            <label className="grid gap-1 text-sm font-semibold text-mute">אנגלית<Tag id={`${id}-en`} dir="ltr" className={cls} value={l.en ?? ''} onChange={(e) => set(f.name, { ...l, en: e.target.value })} /></label>
          </div>
        );
      }
      case 'media': {
        const m = v as Media | null;
        return (
          <div className="flex flex-wrap items-start gap-3">
            {m && (
              <div className="grid gap-2">
                <Thumb m={m} size={130} />
                <button type="button" className={`${ghost} min-h-[44px] text-[15px]`} onClick={() => set(f.name, null)}>הסרה</button>
              </div>
            )}
            <Uploader ready={p.storageReady} imageOnly={f.accept === 'image'} label={m ? 'החלפה' : f.accept === 'image' ? 'העלאת תמונה' : 'העלאת תמונה או סרטון'} onDone={(ms) => set(f.name, ms[0])} />
          </div>
        );
      }
      case 'focal': {
        const m = v as Media | null;
        const x = Number(data.focalX ?? 50), y = Number(data.focalY ?? 50);
        return (
          <div className="grid gap-3">
            {m?.type === 'image' && (
              <div
                className="relative max-w-[640px] cursor-crosshair overflow-hidden rounded-xl"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setData((d) => ({ ...d, focalX: Math.round(((e.clientX - r.left) / r.width) * 100), focalY: Math.round(((e.clientY - r.top) / r.height) * 100) }));
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt="" className="block w-full" />
                <span className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-sale shadow" style={{ left: `${x}%`, top: `${y}%` }} />
              </div>
            )}
            {m?.type === 'video' && <video src={m.url} controls muted className="max-w-[640px] rounded-xl" />}
            {m?.type === 'image' && <p className="text-[15px] text-mute">לחצו על התמונה במקום שצריך להישאר במרכז. הנקודה האדומה מסמנת אותו ({x}% / {y}%).</p>}
            <Uploader ready={p.storageReady} imageOnly={f.accept === 'image'} label={m ? 'החלפה' : f.accept === 'image' ? 'העלאת תמונה' : 'העלאת תמונה או סרטון'} onDone={(ms) => set(f.name, ms[0])} />
          </div>
        );
      }
      case 'reflist': {
        const options = p.refOptions[f.name] ?? [];
        const chosen = ((Array.isArray(v) ? v : []) as string[]).map((x) => options.find((o) => o.value === x)).filter((o): o is RefOption => !!o);
        const ids = chosen.map((o) => o.value);
        const rest = options.filter((o) => !ids.includes(o.value));
        const full = !!f.max && chosen.length >= f.max;
        const swap = (i: number, j: number) => { const next = [...ids]; [next[i], next[j]] = [next[j], next[i]]; set(f.name, next); };
        const small = 'min-h-[44px] min-w-[44px] rounded-lg border border-line bg-white px-3 text-sm font-semibold disabled:opacity-40';
        return (
          <div className="grid gap-3">
            {chosen.length === 0 && <p className="rounded-xl bg-mat px-4 py-3 text-mute">עדיין לא נבחר כלום. בחרו מהרשימה שלמטה.</p>}
            {chosen.map((o, i) => (
              <div key={o.value} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-2.5">
                <Thumb m={o.thumb} size={56} />
                <div className="min-w-0 flex-1">
                  <b className="block">{i + 1}. {o.label}</b>
                  {o.note && <span className="text-[15px] text-sale">{o.note}</span>}
                </div>
                <div className="flex gap-1.5">
                  <button type="button" className={small} disabled={i === 0} aria-label="להעלות מקום אחד" onClick={() => swap(i, i - 1)}>↑</button>
                  <button type="button" className={small} disabled={i === chosen.length - 1} aria-label="להוריד מקום אחד" onClick={() => swap(i, i + 1)}>↓</button>
                  <button type="button" className={small} onClick={() => set(f.name, ids.filter((x) => x !== o.value))}>הסרה</button>
                </div>
              </div>
            ))}
            {full ? (
              <p className="text-[15px] text-mute">הרשימה מלאה ({f.max}). כדי להוסיף אחר, הסירו אחד קודם.</p>
            ) : rest.length > 0 && (
              <select id={id} className={input} value="" onChange={(e) => e.target.value && set(f.name, [...ids, e.target.value])}>
                <option value="">+ הוספה לרשימה…</option>
                {rest.map((o) => <option key={o.value} value={o.value}>{o.label}{o.note ? ` (${o.note})` : ''}</option>)}
              </select>
            )}
          </div>
        );
      }
      case 'medialist': {
        const list = (Array.isArray(v) ? v : []) as Media[];
        return (
          <div className="flex flex-wrap items-start gap-3">
            {list.map((m, i) => (
              <div key={m.url} className="relative grid w-[150px] gap-1.5">
                {i === 0 && <span className="absolute start-2 top-2 rounded-full bg-gold px-2.5 text-[13px] font-extrabold">ראשית</span>}
                <Thumb m={m} size={150} />
                <div className="flex gap-1">
                  {i > 0 && <button type="button" className="min-h-[42px] flex-1 rounded-lg border border-line bg-white text-sm font-semibold" onClick={() => set(f.name, [m, ...list.filter((_, n) => n !== i)])}>לראשית</button>}
                  <button type="button" className="min-h-[42px] flex-1 rounded-lg border border-line bg-white text-sm font-semibold" onClick={() => set(f.name, list.filter((_, n) => n !== i))}>הסרה</button>
                </div>
              </div>
            ))}
            <Uploader ready={p.storageReady} multiple label="הוספת תמונות או סרטונים" onDone={(ms) => set(f.name, [...list, ...ms])} />
          </div>
        );
      }
      default:
        return <input id={id} className={input} value={String(v ?? '')} placeholder={f.placeholder} dir={f.name === 'slug' || f.name === 'whatsapp' ? 'ltr' : undefined} onChange={(e) => set(f.name, e.target.value)} />;
    }
  };

  return (
    <>
      <div className="grid gap-4">
        {groups.map((g) => (
          <section key={g.name || g.fields[0].name} className="overflow-hidden rounded-2xl border border-line bg-white">
            {g.name && <h2 className="border-b border-line px-5 py-4 text-xl font-extrabold">{g.name}</h2>}
            <div className="grid gap-5 p-5">
              {g.fields.map((f) => (
                <div key={f.name} className={f.type === 'boolean' ? 'flex items-center justify-between gap-4' : 'grid gap-1.5'}>
                  <div>
                    <label htmlFor={`f-${f.name}`} className="font-bold">{f.label}{f.required && <span className="text-sale"> *</span>}</label>
                    {f.help && <p className="text-[15px] text-mute">{f.help}</p>}
                  </div>
                  {control(f)}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="sticky bottom-0 z-10 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-[0_-10px_30px_-20px_rgba(0,0,0,.4)]">
        {asking ? (
          <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-[#f9e6e1] px-4 py-2.5 font-bold text-sale">
            למחוק את ה{p.singular}? אי אפשר לבטל את זה.
            <button type="button" className={`${danger} min-h-[44px]`} disabled={pending} onClick={del}>כן, למחוק</button>
            <button type="button" className={`${ghost} min-h-[44px]`} onClick={() => setAsking(false)}>ביטול</button>
          </div>
        ) : p.canDelete && p.id ? (
          <button type="button" className={danger} onClick={() => setAsking(true)}>מחיקת ה{p.singular}</button>
        ) : (
          <span />
        )}
        <div className="flex gap-2.5">
          {!p.singleton && <Link href={back} className={ghost}>חזרה לרשימה</Link>}
          <button type="button" className={primary} disabled={pending} onClick={save}>{pending ? 'שומר…' : 'שמירה'}</button>
        </div>
      </div>
      {toast.node}
    </>
  );
}

/* ------------------------------------------------------------------- login */

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, start] = useTransition();
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError('');
        start(async () => {
          const r = await login(email, password);
          if (r.ok) { router.push('/admin'); router.refresh(); } else setError(r.message);
        });
      }}
    >
      <label className="grid gap-1.5 font-bold">כתובת מייל<input id="login-email" type="email" dir="ltr" autoComplete="username" required className={input} value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="grid gap-1.5 font-bold">סיסמה<input id="login-password" type="password" dir="ltr" autoComplete="current-password" required className={input} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {error && <p role="alert" className="rounded-xl bg-[#f9e6e1] p-3.5 font-semibold text-sale">{error}</p>}
      <button className={primary} disabled={pending}>{pending ? 'מתחבר…' : 'כניסה למערכת'}</button>
    </form>
  );
}
