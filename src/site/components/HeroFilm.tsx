'use client';

import { useEffect, useRef } from 'react';

/** Film 1: the brush paints "Tree of Life" (every 2nd frame of an 8 second Veo clip, 1280x720). */
const FILM = 96;
/** Film 2: starts on the finished painting and pulls back into a living room where it hangs. */
const ROOM = 95;
const filmSrc = (i: number) => `/hero/d/${String(i).padStart(3, '0')}.webp`;
const roomSrc = (i: number) => `/hero/r/${String(i).padStart(3, '0')}.webp`;
/** The painting itself, sharp, framed exactly like film 1's last frame and film 2's first. */
const END = '/hero/end.webp';
/** Film 2's last frame with the real painting set into it, so the room ends on the true colours. */
const ROOM_END = '/hero/end-room.webp';

/**
 * The section's scroll (0 to 1), in four parts:
 * film 1 plays, the painting holds on black with the words, film 2 plays, the room holds.
 * The words' timing (site.css, and the --a/--b of each line on the home page) follows these numbers.
 */
const FILM_END = 0.38;
const ROOM_START = 0.5;
const ROOM_END_AT = 0.92;

/** On a phone the frame is cropped to the screen. Where to look, as a share of the frame's width, through film 1. */
const PHONE_FOCUS: [number, number][] = [[0, 0.36], [0.25, 0.42], [0.45, 0.5], [1, 0.5]];
/** On a phone the picture sits a little higher, leaving room for the words under the painting. */
const PHONE_LIFT = 0.07;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (p: number, from: number, len: number) => clamp01((p - from) / len);

function focusAt(t: number) {
  for (let i = 1; i < PHONE_FOCUS.length; i++) {
    const [t1, f1] = PHONE_FOCUS[i];
    const [t0, f0] = PHONE_FOCUS[i - 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0 || 1);
      return f0 + (f1 - f0) * k * k * (3 - 2 * k);
    }
  }
  return PHONE_FOCUS[PHONE_FOCUS.length - 1][1];
}

/**
 * The opening of the home page: scroll plays a film of a brush painting "Tree of Life",
 * then the camera pulls back and the painting is hanging in a living room.
 * Frames are drawn on a canvas so the film follows the scroll exactly, forwards and back.
 * Children are the words laid over the film; they read the section's --p (0 to 1) in CSS.
 */
export function HeroFilm({ poster, children }: { poster: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = ref.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const phone = matchMedia('(max-width: 1023.98px)').matches;
    const film: (HTMLImageElement | null)[] = Array(FILM).fill(null);
    const room: (HTMLImageElement | null)[] = Array(ROOM).fill(null);
    let dead = false;
    let raf = 0;
    let lastKey = '';
    let endImg: HTMLImageElement | null = null;
    let roomEndImg: HTMLImageElement | null = null;
    let w = 0, h = 0;

    const size = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.round(r.width * dpr);
      h = Math.round(r.height * dpr);
      canvas.width = w;
      canvas.height = h;
      lastKey = '';
    };

    const stage = section.firstElementChild as HTMLElement;
    // 0 when the stage first sticks under the header, 1 when the section has scrolled past it.
    const progress = () => {
      const stick = parseFloat(getComputedStyle(stage).top) || 0;
      const travel = section.offsetHeight - stage.offsetHeight;
      return clamp01((stick - section.getBoundingClientRect().top) / Math.max(travel, 1));
    };

    // The nearest frame that has arrived, so a fast scroll never shows an empty stage.
    const nearest = (list: (HTMLImageElement | null)[], want: number) => {
      let i = want;
      while (i > 0 && !list[i]) i--;
      return list[i] ? i : -1;
    };

    const draw = () => {
      raf = 0;
      if (dead) return;
      // Without motion the film is not played: the finished painting holds, with its words.
      const p = reduce ? (FILM_END + ROOM_START) / 2 : progress();
      section.style.setProperty('--p', p.toFixed(4));
      // The headline and buttons wait in the room at the end; they can be clicked only once shown.
      section.toggleAttribute('data-end', reduce || p > ROOM_END_AT);

      const inRoom = p >= ROOM_START;
      const tFilm = clamp01(p / FILM_END);
      const tRoom = clamp01((p - ROOM_START) / (ROOM_END_AT - ROOM_START));
      const list = inRoom ? room : film;
      let i = nearest(list, Math.round((inRoom ? tRoom : tFilm) * ((inRoom ? ROOM : FILM) - 1)));
      // Film 2 not here yet: hold film 1's end, which is the same picture.
      const base = i >= 0 ? list[i] : null;
      if (inRoom && !base) i = -1;
      // The sharp painting: fades in as film 1 ends, fades out as film 2 starts moving.
      const sharp = endImg ? Math.min(ramp(p, FILM_END - 0.03, 0.05), 1 - ramp(p, ROOM_START, 0.025)) : 0;
      const holdSharp = inRoom && !base && endImg ? 1 : sharp;
      // The room's last frame, with the real painting, fades in as film 2 ends.
      const roomEnd = roomEndImg ? ramp(p, ROOM_END_AT - 0.02, 0.04) : 0;
      const focus = phone && !inRoom ? focusAt(tFilm) : 0.5;

      const key = `${inRoom ? 'r' : 'f'}${i}|${focus.toFixed(3)}|${holdSharp.toFixed(3)}|${roomEnd.toFixed(3)}`;
      if (key === lastKey) return;
      if (!base && !holdSharp) return;

      // Cover the stage; on a phone, slide the crop to follow the brush, then the canvas.
      const paint = (im: HTMLImageElement, alpha: number) => {
        if (alpha <= 0) return;
        const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
        const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
        const dx = Math.min(0, Math.max(w - dw, w / 2 - focus * dw));
        ctx.globalAlpha = alpha;
        ctx.drawImage(im, dx, (h - dh) / 2 - (phone ? PHONE_LIFT * h : 0), dw, dh);
      };
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0b0b0c';
      ctx.fillRect(0, 0, w, h);
      if (base && holdSharp < 1 && roomEnd < 1) paint(base, 1);
      if (endImg) paint(endImg, holdSharp);
      if (roomEndImg) paint(roomEndImg, roomEnd);
      ctx.globalAlpha = 1;
      lastKey = key;
      section.setAttribute('data-ready', '');
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw); };

    const fetchImg = (url: string, keep: (img: HTMLImageElement) => void) =>
      new Promise<void>((done) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => { if (!dead) { keep(img); queue(); } done(); };
        img.onerror = () => done();
        img.src = url;
      });
    const loadFilm = (i: number) => fetchImg(filmSrc(i), (img) => { film[i] = img; });
    const loadRoom = (i: number) => fetchImg(roomSrc(i), (img) => { room[i] = img; });
    const inBatches = async (n: number, load: (i: number) => Promise<void>, from = 0) => {
      for (let k = from; k < n && !dead; k += 6) {
        await Promise.all(Array.from({ length: Math.min(6, n - k) }, (_, j) => load(k + j)));
      }
    };

    size();
    (async () => {
      if (reduce) {
        // Without motion only the finished painting is needed.
        await fetchImg(END, (img) => { endImg = img; });
        return;
      }
      await loadFilm(0);
      await fetchImg(END, (img) => { endImg = img; });
      // The rest load a few at a time, in film order, so what comes first is ready first.
      await inBatches(FILM, loadFilm, 1);
      await inBatches(ROOM, loadRoom);
      await fetchImg(ROOM_END, (img) => { roomEndImg = img; });
    })();

    const onResize = () => { size(); queue(); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', onResize);
    queue();
    return () => {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <section ref={ref} className="oh-film">
      <div className="oh-film__stage">
        {/* The first frame, in the HTML itself, so the opening is never blank and never jumps. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="oh-film__poster" src={poster} alt="" fetchPriority="high" />
        <canvas ref={canvasRef} className="oh-film__canvas" aria-hidden="true" />
        {children}
      </div>
    </section>
  );
}
