import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db, hasDb, schema } from '@/core/db';
import { withinLimit } from '@/core/security/limit';

/** Compared against when the email is unknown, so a wrong email takes as long as a wrong password. */
const NOBODY = bcrypt.hashSync('nobody', 12);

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
        if (!email || !password || password.length > 200 || !hasDb) return null;
        // Here and not in the login form's action: the sign-in address can also be called directly.
        if (!(await withinLimit('login', 10, 15))) return null;
        const [user] = await db().select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
        const match = await bcrypt.compare(password, user?.passwordHash ?? NOBODY);
        if (!user || !match) return null;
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
