import { redirect } from 'next/navigation';
import { LoginForm } from '@/core/admin/ui';
import { currentAdmin } from '@/core/auth/config';
import { hasDb } from '@/core/db';

export const metadata = { title: 'כניסה למערכת הניהול', robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await currentAdmin()) redirect('/admin');
  return (
    <div dir="rtl" lang="he" className="grid min-h-screen place-items-center bg-[#f3f1eb] p-5 text-[17px]">
      <div className="w-full max-w-[440px] rounded-2xl border border-line bg-white p-8">
        <h1 className="text-[30px] font-extrabold tracking-tight">כניסה למערכת הניהול</h1>
        <p className="mb-6 mt-1 text-mute">מכאן מנהלים את הציורים, ההזמנות והתוכן של האתר.</p>
        {hasDb ? (
          <LoginForm />
        ) : (
          <p className="rounded-xl border border-[#ead9a6] bg-[#fbf3dd] p-4">מאגר הנתונים עוד לא מחובר, ולכן אי אפשר להתחבר. צריך להגדיר את DATABASE_URL.</p>
        )}
      </div>
    </div>
  );
}
