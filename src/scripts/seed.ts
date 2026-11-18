/**
 * Fills an empty database with the starting content and creates the first admin user.
 * Safe to run again: a collection that already has rows is left alone.
 *
 *   npm run db:push   (creates the tables)
 *   npm run db:seed
 */
import { loadEnvConfig } from '@next/env';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

loadEnvConfig(process.cwd());

async function main() {
  const { db, schema } = await import('@/core/db');
  const { seed } = await import('@/site/seed');
  const d = db();

  // Categories first: paintings point at them by id.
  const categoryIds: Record<string, string> = {};
  for (const [collection, rows] of Object.entries(seed)) {
    const existing = await d.select({ id: schema.entries.id, data: schema.entries.data }).from(schema.entries).where(eq(schema.entries.collection, collection));
    if (existing.length) {
      if (collection === 'categories') for (const e of existing) categoryIds[String(e.data.slug)] = e.id;
      console.log(`${collection}: already has ${existing.length} rows, left as is`);
      continue;
    }
    let position = 0;
    for (const row of rows) {
      const data = { ...row };
      if (collection === 'artworks' && typeof data.category === 'string') data.category = categoryIds[data.category] ?? '';
      const [created] = await d.insert(schema.entries).values({ collection, data, position: position++ }).returning({ id: schema.entries.id });
      if (collection === 'categories') categoryIds[String(row.slug)] = created.id;
    }
    console.log(`${collection}: added ${rows.length} rows`);
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.log('No admin user created: set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local and run again.');
  } else {
    const [user] = await d.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
    if (user) console.log(`admin ${email}: already exists`);
    else {
      await d.insert(schema.users).values({ email, passwordHash: await bcrypt.hash(password, 12) });
      console.log(`admin ${email}: created`);
    }
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
