'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import type { Lang } from '@/core/content/types';
import { t } from '../../dict';
import type { MuseumWork } from './MuseumScene';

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

export function MuseumView({ lang, works, title, gridHref, museumHref }: { lang: Lang; works: MuseumWork[]; title: string; gridHref: string; museumHref: string }) {
  const router = useRouter();
  const d = t(lang).gallery.museum;
  const onOpen = useCallback((href: string) => router.push(href), [router]);
  // No WebGL on this device: quietly go back to the regular gallery.
  const onUnavailable = useCallback(() => router.replace(gridHref, { scroll: false }), [router, gridHref]);

  return (
    <section className="oh-museum relative h-[calc(100svh-var(--hdr)-56px)] min-h-[440px] overflow-hidden bg-wall">
      <p className="absolute inset-0 grid place-items-center text-mute">{d.loading}</p>
      <MuseumScene works={works} lang={lang} d={d} soldText={t(lang).art.soldFlag} onOpen={onOpen} onUnavailable={onUnavailable} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] flex items-start justify-between gap-4 p-4 sm:p-6">
        <div>
          <span className="eyebrow block">{d.eyebrow}</span>
          <h1 className="serif text-[clamp(26px,3.4vw,44px)] font-bold">{title}</h1>
        </div>
        <ViewToggle lang={lang} museum gridHref={gridHref} museumHref={museumHref} className="pointer-events-auto flex-none" />
      </div>
      {/* The same paintings as ordinary links, for screen readers, keyboards and search engines. */}
      <nav aria-label={d.list} className="sr-only">
        <ul>
          {works.map((w) => (
            <li key={w.href}><Link href={w.href}>{[w.title, w.meta, w.price].filter(Boolean).join(', ')}</Link></li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
