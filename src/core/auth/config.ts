import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db, hasDb, schema } from '@/core/db';

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt', maxAge: 60 * 60 * 12 },
  pages: { signIn: '/admin/login' },
  trustHost: true,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials) => {
        const email = String(credentials?.email ?? '').trim().toLowerCase();
        const password = String(credentials?.password ?? '');
        if (!email || !password || !hasDb) return null;
        const [user] = await db().select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
        if (!user) return null;
        if (!(await bcrypt.compare(password, user.passwordHash))) return null;
        return { id: user.id, email: user.email, name: user.name ?? undefined };
      },
    }),
  ],
});

/**
 * Preview mode: on a developer machine with no database there is nobody to sign in as,
 * so the admin opens read-only. It never applies in production.
 */
export const isPreview = !hasDb && process.env.NODE_ENV !== 'production';

/** Who is signed in, or null. In preview mode a stand-in admin is returned. */
export async function currentAdmin(): Promise<{ email: string } | null> {
  if (isPreview) return { email: 'תצוגה מקדימה' };
  if (!hasDb) return null;
  const session = await auth();
  return session?.user?.email ? { email: session.user.email } : null;
}

/** Use at the top of every admin page. */
export async function requireAdmin(): Promise<{ email: string }> {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}
