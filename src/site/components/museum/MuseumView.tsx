'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import type { Lang } from '@/core/content/types';
import { t } from '../../dict';
import { isCalm } from '../calm';
import type { MuseumWork } from './MuseumScene';
import { withTransition } from './transition';

/** The 3D scene and three.js arrive only when a visitor actually opens the museum view. */
const MuseumScene = dynamic(() => import('./MuseumScene'), { ssr: false });

/** The two-way switch between the regular gallery and the museum walk. Plain links, so it needs no script. */
export function ViewToggle({ lang, museum, gridHref, museumHref, className = '' }: { lang: Lang; museum: boolean; gridHref: string; museumHref: string; className?: string }) {
  const d = t(lang).gallery.museum;
  const side = (on: boolean) => `inline-flex min-h-[46px] items-center px-4 font-semibold ${on ? 'bg-ink text-wall' : 'bg-card/80 text-ink hover:bg-mat'}`;
  return (
    <div role="group" aria-label={d.view} className={`inline-flex border-[1.5px] border-line backdrop-blur ${className}`}>
      <Link href={gridHref} scroll={false} aria-current={!museum ? 'true' : undefined} className={side(!museum)}>{d.grid}</Link>
      <Link href={museumHref} scroll={false} aria-current={museum ? 'true' : undefined} className={side(museum)}>{d.museum}</Link>
    </div>
  );
}

export interface MuseumChip { label: string; href: string; on: boolean }

/** On the grid: a click on a painting lets its picture grow into the picture on the painting's page. */
export function GridTransition() {
  const router = useRouter();
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[data-art]') as HTMLAnchorElement | null;
      const frame = link?.querySelector('img')?.parentElement;
      if (!link || !frame || !('startViewTransition' in document) || isCalm()) return;
      e.preventDefault();
      frame.style.viewTransitionName = 'oh-art';
      withTransition(() => router.push(link.pathname));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [router]);
  return null;
}

export function MuseumView({ lang, works, title, gridHref, museumHref, chips, at }: { lang: Lang; works: MuseumWork[]; title: string; gridHref: string; museumHref: string; chips: MuseumChip[]; at?: string }) {
  const router = useRouter();
  const d = t(lang).gallery.museum;
  const onOpen = useCallback((href: string) => router.push(href), [router]);
  // No WebGL on this device: quietly go back to the regular gallery.
  const onUnavailable = useCallback(() => router.replace(gridHref, { scroll: false }), [router, gridHref]);

  return (
    <section className="oh-museum relative h-[calc(100svh-var(--hdr)-56px)] min-h-[440px] overflow-hidden bg-wall">
      <p className="absolute inset-0 grid place-items-center text-mute">{d.loading}</p>
      <MuseumScene works={works} lang={lang} d={d} soldText={t(lang).art.soldFlag} addText={t(lang).art.add} inCartText={t(lang).art.inCart} startAt={at ? works.findIndex((w) => w.slug === at) : -1} onOpen={onOpen} onUnavailable={onUnavailable} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] bg-gradient-to-b from-wall/80 to-transparent p-4 pb-8 sm:p-6 sm:pb-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="eyebrow block">{d.eyebrow}</span>
            <h1 className="serif text-[clamp(26px,3vw,40px)] font-bold">{title}</h1>
          </div>
          <ViewToggle lang={lang} museum gridHref={gridHref} museumHref={museumHref} className="pointer-events-auto flex-none" />
        </div>
        {chips.length > 2 && (
          <div className="pointer-events-auto -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            {chips.map((c) => (
              <Link key={c.href} href={c.href} scroll={false} aria-current={c.on ? 'true' : undefined} className={`inline-flex min-h-[40px] flex-none items-center border-[1.5px] px-4 text-[15px] font-semibold backdrop-blur ${c.on ? 'border-ink bg-ink text-wall' : 'border-line bg-card/80'}`}>{c.label}</Link>
            ))}
          </div>
        )}
      </div>
      {/* The same paintings as ordinary links, for screen readers, keyboards and search engines.
          The list shows itself while keyboard focus is inside it. */}
      <nav aria-label={d.list} className="oh-museum__list">
        <ul>
          {works.map((w) => (
            <li key={w.href}><Link href={w.href}>{[w.title, w.meta, w.price].filter(Boolean).join(', ')}</Link></li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
