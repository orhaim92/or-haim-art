'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Children, useEffect, useRef, useState } from 'react';
import type { Lang, Media } from '@/core/content/types';
import { type ReviewResult, submitReview, subscribe } from '../actions';
import { t } from '../dict';
import { isCalm, useCalm } from './calm';
import { arrived } from './museum/transition';

/**
 * Switches language and keeps the visitor on the same page. A full page load on purpose:
 * the page's direction (right-to-left or left-to-right) and language are set at the top of the
 * document, which a client-side navigation would keep from the previous language.
 */
export function LangSwitch({ lang }: { lang: Lang }) {
  const path = usePathname() || `/${lang}`;
  const other: Lang = lang === 'he' ? 'en' : 'he';
  const href = path.replace(/^\/(he|en)(?=\/|$)/, `/${other}`);
  return (
    <a href={href} hrefLang={other} lang={other} className="inline-flex min-h-[46px] items-center px-3 font-semibold text-mute hover:text-ink">
      {t(lang).langSwitch}
    </a>
  );
}

export function NavLinks({ lang, mobile }: { lang: Lang; mobile?: boolean }) {
  const path = usePathname() || '';
  const d = t(lang).nav;
  const links: [string, string][] = [['gallery', d.gallery], ['commission', d.commission], ['about', d.about], ['faq', d.faq]];
  return (
    <nav aria-label={d.main} className={mobile ? "wrap flex gap-1 overflow-x-auto border-t border-line lg:hidden" : "hidden gap-1 lg:flex"}>
      {links.map(([slug, label]) => {
        const on = path.startsWith(`/${lang}/${slug}`) || (slug === 'gallery' && path.startsWith(`/${lang}/art/`));
        return (
          <Link key={slug} href={`/${lang}/${slug}`} aria-current={on ? 'page' : undefined} className={`inline-flex min-h-10 flex-none items-center whitespace-nowrap border-b-2 px-4 font-medium ${on ? 'border-gold' : 'border-transparent hover:border-gold'}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Phones and tablets: a menu button in the header that opens the page links under it. */
export function MobileMenu({ lang }: { lang: Lang }) {
  const path = usePathname() || '';
  const d = t(lang).nav;
  const [open, setOpen] = useState(false);
  const links: [string, string][] = [['gallery', d.gallery], ['commission', d.commission], ['about', d.about], ['faq', d.faq]];
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <div className="lg:hidden">
      <button type="button" aria-label={open ? d.closeMenu : d.menu} aria-expanded={open} aria-controls="oh-menu" onClick={() => setOpen(!open)} className="grid h-[46px] w-[46px] place-items-center text-ink">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && <div className="fixed inset-0 top-[var(--hdr)] z-[-1] bg-black/60" onClick={() => setOpen(false)} />}
      <nav id="oh-menu" aria-label={d.main} hidden={!open} className="absolute inset-x-0 top-full border-b border-line bg-wall">
        <div className="wrap grid py-2">
          {links.map(([slug, label]) => {
            const on = path.startsWith(`/${lang}/${slug}`) || (slug === 'gallery' && path.startsWith(`/${lang}/art/`));
            return (
              <Link key={slug} href={`/${lang}/${slug}`} onClick={() => setOpen(false)} aria-current={on ? 'page' : undefined} className={`flex min-h-[54px] items-center border-s-2 ps-4 text-[19px] font-medium ${on ? 'border-gold' : 'border-transparent'}`}>
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export interface HeroSlide { id: string; media: Media; focalX: number; focalY: number }

/** The opening images, one at a time. Each keeps the focal point chosen in the admin. */
export function HeroRotator({ slides }: { slides: HeroSlide[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (slides.length < 2 || isCalm()) return;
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

/** The magnifying glass: its size in pixels, and how far it may enlarge (as far as the photo's sharpness allows). */
const LENS_SIZE = 220;
const LENS_MIN = 2;
const LENS_MAX = 4;

/**
 * A magnifying glass over a picture shown whole (object-contain): with a mouse, a round lens
 * follows the pointer and shows that spot of the full-size picture. Touch screens keep the plain picture.
 */
function useLens(url: string) {
  const box = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const ratio = useRef(0); // the picture's width / height, known once it loads
  const full = useRef(0); // the full-size photo's width in pixels, known once it loads

  const hide = () => {
    if (lens.current) lens.current.style.opacity = '0';
    if (box.current) box.current.style.cursor = '';
  };
  const move = (e: React.PointerEvent) => {
    const b = box.current, l = lens.current;
    if (!b || !l || e.pointerType !== 'mouse' || !ratio.current) return;
    // Where the picture really is inside the box (the rest is the mat around it).
    const r = b.getBoundingClientRect();
    const w = Math.min(r.width, r.height * ratio.current), h = w / ratio.current;
    const left = (r.width - w) / 2, top = (r.height - h) / 2;
    const x = e.clientX - r.left - left, y = e.clientY - r.top - top;
    if (x < 0 || y < 0 || x > w || y > h) return hide();
    const zoom = Math.min(LENS_MAX, Math.max(LENS_MIN, full.current / w || LENS_MIN));
    // Over the picture the lens stands in for the pointer; over the mat around it, the pointer is back.
    b.style.cursor = 'none';
    l.style.opacity = '1';
    l.style.translate = `${e.clientX - r.left - LENS_SIZE / 2}px ${e.clientY - r.top - LENS_SIZE / 2}px`;
    l.style.backgroundSize = `${w * zoom}px ${h * zoom}px`;
    l.style.backgroundPosition = `${LENS_SIZE / 2 - x * zoom}px ${LENS_SIZE / 2 - y * zoom}px`;
  };
  const onLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const im = e.currentTarget;
    ratio.current = im.naturalWidth / im.naturalHeight;
    // The lens shows the original photo; once it arrives, its width sets how far the lens can go.
    full.current = 0;
    const big = new window.Image();
    big.onload = () => { full.current = big.naturalWidth; };
    big.src = url;
  };
  const glass = (
    <div
      ref={lens}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-10 rounded-full opacity-0 shadow-[0_10px_40px_rgb(0_0_0/0.55)] ring-2 ring-white/80 transition-opacity duration-150"
      style={{ width: LENS_SIZE, height: LENS_SIZE, backgroundImage: `url("${url}")`, backgroundRepeat: 'no-repeat' }}
    />
  );
  return { box, glass, onLoad, move, hide };
}

/** The pictures and videos of one painting. The painting is always shown whole. */
export function MediaGallery({ media, alt, lang }: { media: Media[]; alt: string; lang: Lang }) {
  const d = t(lang).art;
  const [i, setI] = useState(0);
  const cur = media[i] ?? media[0];
  const lens = useLens(cur?.url ?? '');
  // Lets a picture that grew out of the gallery or the museum land here (see museum/transition.ts).
  useEffect(() => arrived(), []);
  if (!cur) return <div className="aspect-[4/5] bg-mat" />;
  const image = cur.type !== 'video';
  return (
    <div>
      <div
        ref={lens.box}
        className="oh-media relative aspect-[4/5] overflow-hidden bg-mat sm:aspect-[5/5]"
        style={{ viewTransitionName: 'oh-art' }}
        onPointerMove={image ? lens.move : undefined}
        onPointerLeave={lens.hide}
      >
        {image ? (
          <>
            <Image key={cur.url} src={cur.url} alt={alt} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-contain" onLoad={lens.onLoad} />
            {lens.glass}
          </>
        ) : (
          <video key={cur.url} src={cur.url} aria-label={`${d.video}: ${alt}`} controls playsInline className="absolute inset-0 h-full w-full object-contain" />
        )}
      </div>
      {media.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {media.map((m, n) => (
            <button key={m.url} type="button" aria-label={`${m.type === 'video' ? d.video : d.photo} ${n + 1}`} aria-pressed={n === i} onClick={() => setI(n)} className={`relative h-[92px] w-[92px] border-2 bg-mat ${n === i ? 'border-gold' : 'border-transparent'}`}>
              {m.type === 'video' ? (
                <span className="absolute inset-0 grid place-items-center bg-black text-[26px] text-white" aria-hidden="true">▶</span>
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
  if (state === 'ok') return <p role="status" className="font-bold text-white">{d.joined}</p>;
  return (
    <form onSubmit={send} className="grid gap-2.5">
      <label htmlFor="news-email" className="text-[15px]">{d.email}</label>
      <div className="flex flex-wrap gap-2.5">
        <input id="news-email" type="email" autoComplete="email" aria-invalid={state === 'bad'} aria-describedby={state === 'bad' || state === 'failed' ? 'news-error' : undefined} dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-[52px] min-w-0 flex-1 basis-[220px] border-[1.5px] border-white/50 bg-transparent px-4 text-white placeholder:text-white/50" />
        <button className="btn btn-white min-h-[52px]" disabled={state === 'busy'}>{d.join}</button>
      </div>
      {(state === 'bad' || state === 'failed') && <p id="news-error" role="alert" className="text-[15px] text-sale">{state === 'bad' ? d.badEmail : d.joinFailed}</p>}
    </form>
  );
}

/** A visitor writes a review with 1 to 5 stars. It is saved off; the artist approves it in the admin. */
export function ReviewForm({ lang }: { lang: Lang }) {
  const d = t(lang).review;
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [website, setWebsite] = useState('');
  const [state, setState] = useState<'' | 'busy' | ReviewResult>('');

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    let result: ReviewResult = 'rating';
    if (rating) {
      setState('busy');
      result = await submitReview({ name, text, rating, website });
    }
    setState(result);
    // Take the visitor to the field that needs fixing.
    if (result === 'rating' || result === 'name' || result === 'text') form.querySelector<HTMLElement>(`[name="${result}"]`)?.focus();
  }

  if (state === 'ok') return <p role="status" className="oh-review__done">{d.done}</p>;
  const error = state === 'name' ? d.needName : state === 'text' ? d.needText : state === 'rating' ? d.needRating : state === 'failed' ? d.failed : state === 'preview' ? d.preview : '';
  const shown = hover || rating;

  return (
    <form onSubmit={send} className="oh-review" noValidate>
      <fieldset className="oh-review__stars" onMouseLeave={() => setHover(0)}>
        <legend>{d.stars}</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= shown ? 'is-on' : ''} onMouseEnter={() => setHover(n)}>
            <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} aria-describedby={state === 'rating' ? 'review-error' : undefined} aria-label={d.star(n)} />
            <span aria-hidden="true">★</span>
          </label>
        ))}
      </fieldset>
      <label className="oh-review__label">
        {d.name}
        <input className="field" name="name" required aria-invalid={state === 'name'} aria-describedby={state === 'name' ? 'review-error' : undefined} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" />
      </label>
      <label className="oh-review__label">
        {d.body}
        <textarea className="field" name="text" required aria-invalid={state === 'text'} aria-describedby={state === 'text' ? 'review-error' : undefined} value={text} onChange={(e) => setText(e.target.value)} maxLength={800} rows={4} />
      </label>
      {/* Hidden from people; bots fill it in. */}
      <input className="oh-review__trap" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} aria-hidden="true" name="website" />
      {error && <p id="review-error" role="alert" className="text-[15px] text-sale">{error}</p>}
      <div>
        <button className="btn" disabled={state === 'busy'}>{state === 'busy' ? d.sending : d.send}</button>
      </div>
    </form>
  );
}

/**
 * A carousel: the current slide in the middle, its neighbours peeking out blurred at the sides,
 * arrows and dots to move, a swipe on a phone. It moves on by itself every few seconds, and waits
 * while the mouse is over it, while focus is inside, after a swipe, and while it is off screen.
 * The slides are passed as children, so pages can render them on the server.
 */
export function Carousel({ lang, label, className = '', every = 5000, children }: { lang: Lang; label: string; className?: string; every?: number; children: React.ReactNode }) {
  const slides = Children.toArray(children);
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const calm = useCalm();
  const atRef = useRef(0);
  atRef.current = at;
  const hold = useRef({ hover: false, focus: false, visible: false, touchUntil: 0, lastMove: 0 });
  const he = lang === 'he';
  const many = slides.length > 1;

  // Which slide is in the middle: the one whose centre is closest to the track's centre.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const pick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const mid = r.left + r.width / 2;
      let best = 0, bestD = Infinity;
      Array.from(el.children).forEach((c, i) => {
        const b = c.getBoundingClientRect();
        const d = Math.abs(b.left + b.width / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      setAt(best);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(pick); };
    pick();
    el.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => { el.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); if (raf) cancelAnimationFrame(raf); };
  }, [slides.length]);

  const go = (i: number) => {
    const el = track.current;
    const n = slides.length;
    const target = el?.children[((i % n) + n) % n] as HTMLElement | undefined;
    if (!el || !target) return;
    hold.current.lastMove = Date.now();
    // Scroll the track by the distance between the two centres: right-to-left safe, and the page never moves.
    const t = target.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    // The larger-text choice zooms the page, and a scroll distance is counted before the zoom.
    const zoom = (el as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom || 1;
    el.scrollBy({ left: (t.left + t.width / 2 - (r.left + r.width / 2)) / zoom, behavior: isCalm() ? 'auto' : 'smooth' });
  };

  // Moves on by itself, unless something says to wait.
  useEffect(() => {
    if (slides.length < 2 || calm || paused) return;
    hold.current.lastMove = Date.now();
    const box = root.current;
    const seen = new IntersectionObserver(([e]) => { hold.current.visible = e.isIntersecting; }, { threshold: 0.4 });
    if (box) seen.observe(box);
    const tick = setInterval(() => {
      const h = hold.current;
      const now = Date.now();
      if (h.hover || h.focus || !h.visible || document.hidden || now < h.touchUntil || now - h.lastMove < every) return;
      go(atRef.current + 1);
    }, 250);
    return () => { clearInterval(tick); seen.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length, every, calm, paused]);

  if (!slides.length) return null;
  return (
    <div
      ref={root}
      className={`oh-carousel ${className}`}
      role="region"
      aria-roledescription={he ? 'קרוסלה' : 'carousel'}
      aria-label={label}
      onMouseEnter={() => { hold.current.hover = true; }}
      onMouseLeave={() => { hold.current.hover = false; hold.current.lastMove = Date.now(); }}
      onFocus={() => { hold.current.focus = true; }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) { hold.current.focus = false; hold.current.lastMove = Date.now(); } }}
      onTouchStart={() => { hold.current.touchUntil = Date.now() + 8000; }}
    >
      <div className="oh-carousel__stage">
        <div className="oh-carousel__track" ref={track} role="group" aria-label={label} tabIndex={many ? 0 : undefined}>
          {slides.map((slide, i) => (
            <div
              key={i}
              className={`oh-carousel__slide ${i === at ? 'is-on' : ''}`}
              data-i={i}
              role="group"
              aria-roledescription={he ? 'שקופית' : 'slide'}
              aria-label={`${i + 1} / ${slides.length}`}
              aria-hidden={i === at ? undefined : true}
              onClick={i === at ? undefined : () => go(i)}
            >
              {/* The neighbours are only a hint that there is more: not read out, not reachable, still clickable. */}
              <div className="oh-carousel__in" inert={i !== at}>{slide}</div>
            </div>
          ))}
        </div>
        {many && (
          <>
            <button type="button" className="oh-carousel__arrow oh-carousel__arrow--prev" onClick={() => go(at - 1)} aria-label={he ? 'הקודם' : 'Previous'}>
              <span aria-hidden="true">{he ? '›' : '‹'}</span>
            </button>
            <button type="button" className="oh-carousel__arrow oh-carousel__arrow--next" onClick={() => go(at + 1)} aria-label={he ? 'הבא' : 'Next'}>
              <span aria-hidden="true">{he ? '‹' : '›'}</span>
            </button>
          </>
        )}
      </div>
      {many && (
        <div className="oh-carousel__dots">
          {/* Anything that moves by itself needs a way to stop it. */}
          {!calm && (
            <button type="button" className="oh-carousel__pause" onClick={() => setPaused(!paused)} aria-label={paused ? (he ? 'להפעיל את המעבר האוטומטי' : 'Start moving automatically') : (he ? 'לעצור את המעבר האוטומטי' : 'Stop moving automatically')}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">{paused ? <path d="M7 4v16l13-8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}</svg>
            </button>
          )}
          {slides.map((_, i) => (
            <button key={i} type="button" aria-label={he ? `מעבר לתמונה ${i + 1} מתוך ${slides.length}` : `Go to slide ${i + 1} of ${slides.length}`} aria-current={i === at ? 'true' : undefined} className={i === at ? 'is-on' : ''} onClick={() => go(i)} />
          ))}
        </div>
      )}
    </div>
  );
}
