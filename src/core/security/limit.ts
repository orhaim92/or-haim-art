import { createHash } from 'node:crypto';
import { and, eq, lt, sql } from 'drizzle-orm';
import { headers } from 'next/headers';
import { db, hasDb, schema } from '@/core/db';

/** Kept in `entries` under a name no admin screen shows, so no migration is needed. */
const LIMITS = '_limits';

/**
 * Counts one attempt by this visitor and says whether they are still within the limit.
 * `what` names the action ("login"), `max` is how many attempts fit in `minutes`.
 * The address is stored only as a keyed hash. If the count itself fails, the visitor is let through:
 * a hiccup in the limiter must not lose an order.
 */
export async function withinLimit(what: string, max: number, minutes: number): Promise<boolean> {
  if (!hasDb) return true;
  try {
    const h = await headers();
    // On Vercel both headers are set by the platform and cannot be forged by the visitor.
    const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
    const key = createHash('sha256').update(`${process.env.AUTH_SECRET ?? ''}|${what}|${ip}`).digest('hex').slice(0, 32);
    const { entries } = schema;
    await db().delete(entries).where(and(eq(entries.collection, LIMITS), lt(entries.createdAt, sql`now() - interval '1 day'`)));
    await db().insert(entries).values({ collection: LIMITS, data: { key } });
    const [row] = await db()
      .select({ n: sql<number>`count(*)` })
      .from(entries)
      .where(and(eq(entries.collection, LIMITS), sql`${entries.data}->>'key' = ${key}`, sql`${entries.createdAt} > now() - make_interval(mins => ${minutes}::int)`));
    return Number(row.n) <= max;
  } catch {
    return true;
  }
}
