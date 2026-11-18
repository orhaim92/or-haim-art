import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EntryForm } from '@/core/admin/ui';
import { get, list } from '@/core/content/store';
import type { Localized } from '@/core/content/types';
import { collection as findCollection } from '@/site/collections';

export default async function EntryPage({ params }: { params: Promise<{ collection: string; id: string }> }) {
  const { collection: key, id } = await params;
  const col = findCollection(key);
  if (!col || col.singleton) notFound();
  const isNew = id === 'new';
  if (isNew && col.noCreate) notFound();
  const entry = isNew ? undefined : await get(key, decodeURIComponent(id));
  if (!isNew && !entry) notFound();

  // Choices for fields that point at another collection (a painting's category).
  const refOptions: Record<string, { value: string; label: string }[]> = {};
  for (const f of col.fields) {
    if (f.type !== 'ref' || !f.ref) continue;
    const target = findCollection(f.ref);
    refOptions[f.name] = (await list(f.ref)).map((e) => ({ value: e.id, label: target?.title(e.data, () => undefined) || ((e.data.name as Localized | undefined)?.he ?? e.id) }));
  }

  const title = isNew ? `${col.singular} חדש` : col.title(entry!.data, () => undefined);
  return (
    <>
      <Link href={`/admin/${key}`} className="inline-flex min-h-[44px] items-center font-bold text-mute hover:text-ink">→ חזרה אל {col.label}</Link>
      <h1 className="mb-5 mt-1 text-[34px] font-extrabold tracking-tight">{isNew ? `הוספת ${col.singular}` : `עריכה: ${title}`}</h1>
      <EntryForm
        collection={key}
        singular={col.singular}
        id={isNew ? null : entry!.id}
        singleton={false}
        fields={col.fields}
        refOptions={refOptions}
        initial={isNew ? { ...(col.defaults ?? {}) } : entry!.data}
        storageReady={!!process.env.BLOB_READ_WRITE_TOKEN}
        canDelete
      />
    </>
  );
}
