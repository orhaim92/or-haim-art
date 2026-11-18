'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Lang, Media } from '@/core/content/types';
import { subscribe } from '../actions';
import { t } from '../dict';

/** Switches language and keeps the visitor on the same page. */
export function LangSwitch({ lang }: { lang: Lang }) {
  const path = usePathname() || `/${lang}`;
  const other: Lang = lang === 'he' ? 'en' : 'he';
  const href = path.replace(/^\/(he|en)(?=\/|$)/, `/${other}`);
  return (
    <Link href={href} className="inline-flex min-h-[46px] items-center px-3 font-semibold text-mute hover:text-ink">
      {t(lang).langSwitch}
    </Link>
  );
}

export function NavLinks({ lang, mobile }: { lang: Lang; mobile?: boolean }) {
  const path = usePathname() || '';
  const d = t(lang).nav;
  const links: [string, string][] = [['gallery', d.gallery], ['commission', d.commission], ['about', d.about], ['faq', d.faq]];
  return (
    <nav aria-label="Main" className={mobile ? "wrap flex gap-1 overflow-x-auto border-t border-line lg:hidden" : "hidden gap-1 lg:flex"}>
      {links.map(([slug, label]) => {
        const on = path.startsWith(`/${lang}/${slug}`) || (slug === 'gallery' && path.startsWith(`/${lang}/art/`));
        return (
          <Link key={slug} href={`/${lang}/${slug}`} className={`inline-flex min-h-11 flex-none items-center whitespace-nowrap border-b-2 px-4 font-semibold ${on ? 'border-gold' : 'border-transparent hover:border-gold'}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export interface HeroSlide { id: string; media: Media; focalX: number; focalY: number }

/** The opening images, one at a time. Each keeps the focal point chosen in the admin. */
export function HeroRotator({ slides }: { slides: HeroSlide[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setI((v) => (v + 1) % slides.length), 6500);
    return () => clearInterval(id);
  }, [slides.length]);
  return (
    <>
      {slides.map((s, n) => {
        const pos = `${s.focalX}% ${s.focalY}%`;
        return (
          <div key={s.id} className={`absolute inset-0 transition-opacity duration-[1400ms] ${n === i ? 'opacity-100' : 'opacity-0'}`}>
            {s.media.type === 'video' ? (
              <video src={s.media.url} autoPlay muted loop playsInline className="h-full w-full object-cover" style={{ objectPosition: pos }} />
            ) : (
              <Image src={s.media.url} alt="" fill priority={n === 0} sizes="100vw" className="object-cover" style={{ objectPosition: pos }} />
            )}
          </div>
        );
      })}
    </>
  );
}

/** The pictures and videos of one painting. The painting is always shown whole. */
export function MediaGallery({ media, alt }: { media: Media[]; alt: string }) {
  const [i, setI] = useState(0);
  const cur = media[i] ?? media[0];
  if (!cur) return <div className="aspect-[4/5] bg-mat" />;
  return (
    <div>
      <div className="relative aspect-[4/5] bg-mat sm:aspect-[5/5]">
        {cur.type === 'video' ? (
          <video key={cur.url} src={cur.url} controls playsInline className="absolute inset-0 h-full w-full object-contain" />
        ) : (
          <Image key={cur.url} src={cur.url} alt={alt} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-contain" />
        )}
      </div>
      {media.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {media.map((m, n) => (
            <button key={m.url} type="button" aria-label={`${alt} ${n + 1}`} aria-pressed={n === i} onClick={() => setI(n)} className={`relative h-[92px] w-[92px] border-2 bg-mat ${n === i ? 'border-gold' : 'border-transparent'}`}>
              {m.type === 'video' ? (
                <span className="absolute inset-0 grid place-items-center bg-ink text-[26px] text-white">▶</span>
              ) : (
                <Image src={m.url} alt="" fill sizes="92px" className="object-cover" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Newsletter({ lang }: { lang: Lang }) {
  const d = t(lang).footer;
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'' | 'busy' | 'ok' | 'bad' | 'failed'>('');
  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState('busy');
    setState(await subscribe(email));
  }
  if (state === 'ok') return <p className="font-bold text-white">{d.joined}</p>;
  return (
    <form onSubmit={send} className="grid gap-2.5">
      <div className="flex flex-wrap gap-2.5">
        <input id="news-email" type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={d.email} aria-label={d.email} className="min-h-[52px] min-w-0 flex-1 basis-[220px] border-[1.5px] border-white/30 bg-transparent px-4 text-white placeholder:text-white/50" />
        <button className="btn btn-gold min-h-[52px]" disabled={state === 'busy'}>{d.join}</button>
      </div>
      {(state === 'bad' || state === 'failed') && <p role="alert" className="text-[15px] text-[#ffb4a3]">{state === 'bad' ? d.badEmail : d.joinFailed}</p>}
    </form>
  );
}
