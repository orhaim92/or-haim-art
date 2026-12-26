import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { db, hasDb, schema } from '@/core/db';
import { seed } from '@/site/seed';
import type { Entry } from './types';

type Data = Record<string, unknown>;

/** Preview mode: no database yet, so the seed content is served read-only. */
function seedEntries(collection: string): Entry[] {
  const rows = (seed as Record<string, Data[]>)[collection] ?? [];
  return rows.map((data, i) => ({
    id: String(data.slug ?? `${collection}-${i + 1}`),
    collection,
    data,
    position: i,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
  }));
}

const toEntry = (r: typeof schema.entries.$inferSelect): Entry => ({
  id: r.id,
  collection: r.collection,
  data: r.data,
  position: r.position,
  createdAt: r.createdAt.toISOString(),
  updatedAt: r.updatedAt.toISOString(),
});

export async function list<T = Data>(collection: string): Promise<Entry<T>[]> {
  if (!hasDb) return seedEntries(collection) as Entry<T>[];
  const rows = await db()
    .select()
    .from(schema.entries)
    .where(eq(schema.entries.collection, collection))
    .orderBy(asc(schema.entries.position), desc(schema.entries.createdAt));
  return rows.map(toEntry) as Entry<T>[];
}

export async function get<T = Data>(collection: string, id: string): Promise<Entry<T> | undefined> {
  if (!hasDb) return seedEntries(collection).find((e) => e.id === id) as Entry<T> | undefined;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  const [row] = await db()
    .select()
    .from(schema.entries)
    .where(and(eq(schema.entries.collection, collection), eq(schema.entries.id, id)))
    .limit(1);
  return row ? (toEntry(row) as Entry<T>) : undefined;
}

/** The single row of a singleton collection (site settings). */
export async function single<T = Data>(collection: string): Promise<Entry<T>> {
  const [first] = await list<T>(collection);
  if (first) return first;
  return { id: 'new', collection, data: ((seed as Record<string, Data[]>)[collection]?.[0] ?? {}) as T, position: 0, createdAt: new Date(0).toISOString(), updatedAt: new Date(0).toISOString() };
}

export async function create(collection: string, data: Data, first = false): Promise<Entry> {
  const [edge] = await db()
    .select({
      min: sql<number>`coalesce(min(${schema.entries.position}), 0)`,
      max: sql<number>`coalesce(max(${schema.entries.position}), -1)`,
    })
    .from(schema.entries)
    .where(eq(schema.entries.collection, collection));
  const position = first ? Number(edge.min) - 1 : Number(edge.max) + 1;
  const [row] = await db().insert(schema.entries).values({ collection, data, position }).returning();
  return toEntry(row);
}

export async function update(collection: string, id: string, data: Data): Promise<void> {
  await db()
    .update(schema.entries)
    .set({ data, updatedAt: new Date() })
    .where(and(eq(schema.entries.collection, collection), eq(schema.entries.id, id)));
}

export async function remove(collection: string, id: string): Promise<void> {
  await db()
    .delete(schema.entries)
    .where(and(eq(schema.entries.collection, collection), eq(schema.entries.id, id)));
}

/** Swap an entry with its neighbour. dir -1 moves it up, +1 moves it down. */
export async function move(collection: string, id: string, dir: -1 | 1): Promise<void> {
  const rows = await list(collection);
  const i = rows.findIndex((r) => r.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return;
  const order = rows.map((r) => r.id);
  [order[i], order[j]] = [order[j], order[i]];
  await db().transaction(async (tx) => {
    for (let p = 0; p < order.length; p++) {
      await tx.update(schema.entries).set({ position: p }).where(eq(schema.entries.id, order[p]));
    }
  });
}

export async function count(collection: string): Promise<number> {
  return (await list(collection)).length;
}
