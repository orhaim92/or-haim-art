import data from './seed-data.json';

/** The content the site starts with. Used to fill an empty database, and served as-is in preview mode. */
export const seed: Record<string, Record<string, unknown>[]> = data;
