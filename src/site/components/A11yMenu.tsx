'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '@/core/content/types';
import { A11Y_KEY, type A11yPrefs } from '../a11y';
import { t } from '../dict';
import { A11Y_EVENT } from './calm';

const NONE: A11yPrefs = { text: 0, contrast: false, links: false, motion: false };

function apply(p: A11yPrefs) {
  const d = document.documentElement.dataset;
  const set = (key: string, value: string | false) => { if (value) d[key] = value; else delete d[key]; };
  set('text', p.text ? String(p.text) : false);
  set('contrast', p.contrast && 'high');
  set('links', p.links && 'on');
  set('motion', p.motion && 'off');
  window.dispatchEvent(new Event(A11Y_EVENT));
}

/** The accessibility menu in the header: larger text, stronger contrast, underlined links, no motion. */
export function A11yMenu({ lang }: { lang: Lang }) {
  const d = t(lang).a11y;
  const path = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<A11yPrefs>(NONE);

  useEffect(() => {
    try { setPrefs({ ...NONE, ...JSON.parse(localStorage.getItem(A11Y_KEY) || '{}') }); } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); };
  }, [open]);

  const save = (next: A11yPrefs) => {
    setPrefs(next);
    apply(next);
    try { localStorage.setItem(A11Y_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  const row = 'flex min-h-[48px] w-full items-center justify-between gap-4 text-start';
  const toggle = (key: 'contrast' | 'links' | 'motion', label: string) => (
    <button type="button" role="switch" aria-checked={prefs[key]} onClick={() => save({ ...prefs, [key]: !prefs[key] })} className={row}>
      {label}
      <span aria-hidden="true" className="oh-switch" />
    </button>
  );

  return (
    <div ref={root} onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <button ref={button} type="button" aria-label={d.title} title={d.title} aria-expanded={open} aria-controls="oh-a11y" onClick={() => setOpen(!open)} className="grid h-[46px] w-[46px] place-items-center text-ink hover:text-white">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="6.9" r="1.1" fill="currentColor" />
          <path d="M6.8 9.8 12 10.9l5.2-1.1M12 10.9v3.3M9.2 18.6 12 14.2l2.8 4.4" />
        </svg>
      </button>
      <div id="oh-a11y" role="group" aria-label={d.title} hidden={!open} className="absolute end-0 top-full max-h-[calc(100svh-var(--hdr))] w-full max-w-[340px] overflow-auto border border-line bg-card p-5 text-[17px]">
        <div className="flex min-h-[48px] items-center justify-between gap-4">
          <span id="oh-a11y-text">{d.text}</span>
          <div role="group" aria-labelledby="oh-a11y-text" className="flex">
            {([0, 1, 2] as const).map((n) => (
              <button key={n} type="button" aria-label={d.sizes[n]} aria-pressed={prefs.text === n} onClick={() => save({ ...prefs, text: n })} style={{ fontSize: 15 + n * 4 }} className={`h-11 w-11 border border-line font-bold ${prefs.text === n ? 'bg-ink text-wall' : ''}`}>{d.letter}</button>
            ))}
          </div>
        </div>
        {toggle('contrast', d.contrast)}
        {toggle('links', d.links)}
        {toggle('motion', d.motion)}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 border-t border-line pt-3">
          <button type="button" onClick={() => save(NONE)} className="min-h-11 underline">{d.reset}</button>
          <Link href={`/${lang}/accessibility`} className="inline-flex min-h-11 items-center underline">{d.statement}</Link>
        </div>
      </div>
    </div>
  );
}
