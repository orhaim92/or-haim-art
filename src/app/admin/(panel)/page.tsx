import Link from 'next/link';
import { requireAdmin } from '@/core/auth/config';
import { list } from '@/core/content/store';
import { collections } from '@/site/collections';

/** The first screen: what needs attention today, then a door into every area. */
export default async function Dashboard() {
  // Checked here and not only in the layout: a page can be requested without its layout.
  await requireAdmin();
  const all = await Promise.all(collections.filter((c) => !c.singleton).map(async (c) => ({ c, rows: await list<Record<string, unknown>>(c.key) })));
  const of = (key: string) => all.find((x) => x.c.key === key)?.rows ?? [];
  const newOrders = of('orders').filter((o) => (o.data.status ?? 'pending') === 'pending').length;
  const artworks = of('artworks');
  const forSale = artworks.filter((a) => a.data.originalAvailable && !a.data.hidden).length;
  const hidden = artworks.filter((a) => a.data.hidden).length;
  const noEnglish = artworks.filter((a) => !(a.data.description as { en?: string } | undefined)?.en).length;

  const todo: [string, string, string][] = [];
  if (newOrders) todo.push([`${newOrders} הזמנות חדשות מחכות לטיפול`, '/admin/orders', 'להזמנות']);
  if (hidden) todo.push([`${hidden} ציורים מוסתרים מהאתר`, '/admin/artworks', 'לציורים']);
  if (noEnglish) todo.push([`ל-${noEnglish} ציורים חסר תיאור באנגלית`, '/admin/artworks', 'לציורים']);

  return (
    <>
      <h1 className="text-[34px] font-extrabold tracking-tight">שלום, מה עושים היום?</h1>
      <p className="mb-6 mt-1 max-w-[40em] text-mute">מכאן מנהלים את כל האתר: הציורים, ההזמנות, התמונות והכיתובים. כל שינוי שנשמר מופיע באתר מיד.</p>

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-5"><span className="text-mute">ציורים זמינים למכירה</span><b className="block text-[40px] font-extrabold leading-tight">{forSale}</b><span className="text-[15px] text-mute">מתוך {artworks.length} ציורים</span></div>
        <div className="rounded-2xl border border-line bg-white p-5"><span className="text-mute">הזמנות חדשות</span><b className="block text-[40px] font-extrabold leading-tight">{newOrders}</b><span className="text-[15px] text-mute">{of('orders').length} הזמנות בסך הכול</span></div>
        <div className="rounded-2xl border border-line bg-white p-5"><span className="text-mute">נרשמים לניוזלטר</span><b className="block text-[40px] font-extrabold leading-tight">{of('subscribers').length}</b><span className="text-[15px] text-mute">מהטופס בתחתית האתר</span></div>
      </div>

      <div className="mb-5 overflow-hidden rounded-2xl border border-line bg-white">
        <h2 className="border-b border-line px-5 py-4 text-xl font-extrabold">מה צריך טיפול</h2>
        {todo.length === 0 ? (
          <p className="px-5 py-6 text-mute">הכול מסודר. אין משהו שמחכה לכם כרגע.</p>
        ) : (
          todo.map(([text, href, label]) => (
            <div key={text} className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5 first:border-t-0">
              <span>{text}</span>
              <Link href={href} className="inline-flex min-h-[44px] items-center rounded-xl border border-line px-4 font-bold">{label}</Link>
            </div>
          ))
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {collections.map((c) => (
          <Link key={c.key} href={`/admin/${c.key}`} className="rounded-2xl border border-line bg-white p-5 hover:border-green">
            <b className="block text-xl">{c.label}{!c.singleton && <span className="ms-2 font-medium text-mute">{of(c.key).length}</span>}</b>
            <span className="text-[15px] text-mute">{c.description}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
