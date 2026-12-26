import Link from 'next/link';
import { logout } from '@/core/admin/actions';
import { isPreview, requireAdmin } from '@/core/auth/config';
import { list } from '@/core/content/store';
import { collections } from '@/site/collections';

export const metadata = { title: 'מערכת הניהול', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const newOrders = (await list<{ status?: string }>('orders')).filter((o) => (o.data.status ?? 'pending') === 'pending').length;
  const item = 'flex min-h-[50px] items-center justify-between gap-2 rounded-xl px-3.5 font-semibold whitespace-nowrap hover:bg-white/10';

  return (
    <div dir="rtl" lang="he" className="grid min-h-screen bg-[#f3f1eb] text-[17px] leading-normal lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="flex gap-1.5 overflow-x-auto bg-green p-3 text-[#dce6de] lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:p-4">
        <Link href="/admin" className="hidden px-3 pb-4 pt-1 text-[22px] font-extrabold leading-tight text-white lg:block">
          מערכת הניהול
          <small className="block text-sm font-medium text-[#a9bdaf]">אור חיים סבג · גלריה</small>
        </Link>
        <Link href="/admin" className={item}>ראשי</Link>
        {collections.map((c) => (
          <Link key={c.key} href={`/admin/${c.key}`} className={item}>
            {c.label}
            {c.key === 'orders' && newOrders > 0 && <i className="rounded-full bg-gold px-2 text-sm font-extrabold not-italic text-ink">{newOrders}</i>}
          </Link>
        ))}
        <div className="mt-auto hidden gap-2 lg:grid">
          <a href="/he" target="_blank" rel="noopener" className="flex min-h-[46px] items-center justify-center rounded-xl border border-white/30 font-semibold text-white">לצפייה באתר</a>
          {!isPreview && (
            <form action={logout}><button className="min-h-[46px] w-full rounded-xl border border-white/30 font-semibold text-white">יציאה ({admin.email})</button></form>
          )}
        </div>
      </aside>
      <main className="min-w-0 px-[clamp(16px,3vw,44px)] pb-24 pt-7">
        {isPreview && (
          <p className="mb-5 rounded-xl border border-[#ead9a6] bg-[#fbf3dd] px-4 py-3 text-[15px]">
            <b>מצב תצוגה מקדימה.</b> מאגר הנתונים עוד לא מחובר, ולכן רואים את התוכן ההתחלתי ואי אפשר לשמור שינויים. אחרי שמוסיפים את DATABASE_URL לקובץ ‎.env.local המערכת עובדת במלואה ודורשת התחברות.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
