import { list } from '@/core/content/store';
import type { Field, Localized } from '@/core/content/types';
import { collection as findCollection } from '@/site/collections';
import type { RefOption } from './ui';

/** Choices for fields that point at another collection: a painting's category, the paintings on the home page. */
export async function refOptionsFor(fields: Field[]): Promise<Record<string, RefOption[]>> {
  const out: Record<string, RefOption[]> = {};
  for (const f of fields) {
    if ((f.type !== 'ref' && f.type !== 'reflist') || !f.ref) continue;
    const target = findCollection(f.ref);
    out[f.name] = (await list(f.ref)).map((e) => ({
      value: e.id,
      label: target?.title(e.data, () => undefined) || ((e.data.name as Localized | undefined)?.he ?? e.id),
      thumb: target?.thumb?.(e.data),
      note: e.data.hidden ? 'מוסתר מהאתר' : undefined,
    }));
  }
  return out;
}
