import { notFound } from 'next/navigation';
import { refOptionsFor } from '@/core/admin/refs';
import { EntryForm, EntryList, type Row } from '@/core/admin/ui';
import { requireAdmin } from '@/core/auth/config';
import { list, single } from '@/core/content/store';
import type { RefLookup } from '@/core/content/types';
import { collection as findCollection } from '@/site/collections';

export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  // Checked here and not only in the layout: a page can be requested without its layout.
  await requireAdmin();
  const { collection: key } = await params;
  const col = findCollection(key);
  if (!col) notFound();
  const storageReady = !!process.env.BLOB_READ_WRITE_TOKEN;

  const head = (
    <div className="mb-5">
      <h1 className="text-[34px] font-extrabold tracking-tight">{col.label}</h1>
      <p className="mt-1 max-w-[44em] text-mute">{col.description}</p>
    </div>
  );

  if (col.singleton) {
    const entry = await single(key);
    return (
      <>
        {head}
        <EntryForm collection={key} singular={col.singular} id={entry.id === 'new' ? null : entry.id} singleton fields={col.fields} refOptions={await refOptionsFor(col.fields)} initial={entry.data} storageReady={storageReady} canDelete={false} />
      </>
    );
  }

  // Titles of related rows (a painting's category) are looked up once for the whole list.
  const refKeys = [...new Set(col.fields.filter((f) => f.type === 'ref' && f.ref).map((f) => f.ref!))];
  const refData = Object.fromEntries(await Promise.all(refKeys.map(async (k) => [k, await list(k)] as const)));
  const refs: RefLookup = (c, id) => refData[c]?.find((e) => e.id === id)?.data;

  const entries = await list(key);
  const rows: Row[] = entries.map((e) => {
    const sel = col.quickSelect ? col.fields.find((f) => f.name === col.quickSelect) : undefined;
    return {
      id: e.id,
      title: col.title(e.data, refs),
      subtitle: col.subtitle?.(e.data, refs) ?? '',
      thumb: col.thumb?.(e.data),
      hasThumb: !!col.thumb,
      badges: col.badges?.(e.data) ?? [],
      quick: (col.quick ?? []).map((name) => ({ name, label: col.fields.find((f) => f.name === name)?.label ?? name, value: !!e.data[name] })),
      select: sel ? { name: sel.name, value: String(e.data[sel.name] ?? sel.options?.[0]?.value ?? ''), options: sel.options ?? [] } : undefined,
    };
  });

  return (
    <>
      {head}
      <EntryList collection={key} singular={col.singular} rows={rows} sortable={!!col.sortable} canCreate={!col.noCreate} canExport={!!col.csv} searchPlaceholder={col.searchPlaceholder} emptyText={col.emptyText} />
    </>
  );
}
