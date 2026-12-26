import { currentAdmin } from '@/core/auth/config';
import { list } from '@/core/content/store';
import { collection as findCollection } from '@/site/collections';

/** Downloads a collection as a CSV file that opens correctly in Excel, Hebrew included. */
export async function GET(_request: Request, { params }: { params: Promise<{ collection: string }> }) {
  if (!(await currentAdmin())) return new Response('Unauthorized', { status: 401 });
  const { collection: key } = await params;
  const col = findCollection(key);
  if (!col?.csv) return new Response('Not found', { status: 404 });

  // Text typed by strangers must not run as a formula when the file is opened in Excel.
  const safe = (v: string) => (/^[\s]*[=+\-@]/.test(v) && !/^[+-]?[\d\s().]+$/.test(v) ? `'${v}` : v);
  const cell = (v: string) => `"${safe(String(v ?? '')).replace(/"/g, '""')}"`;
  const rows = await list(key);
  const lines = [col.csv.map((c) => cell(c.label)).join(','), ...rows.map((r) => col.csv!.map((c) => cell(c.value(r.data, r.createdAt))).join(','))];
  // The BOM tells Excel the file is UTF-8, otherwise Hebrew turns into gibberish.
  return new Response('﻿' + lines.join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${key}-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
