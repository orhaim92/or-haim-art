import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

/** False until DATABASE_URL is set. The site then runs in preview mode on the seed content. */
export const hasDb = !!process.env.DATABASE_URL;

let cached: PostgresJsDatabase<typeof schema> | null = null;

export function db(): PostgresJsDatabase<typeof schema> {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  if (!cached) {
    const client = postgres(process.env.DATABASE_URL, { prepare: false });
    cached = drizzle(client, { schema });
  }
  return cached;
}

export { schema };
