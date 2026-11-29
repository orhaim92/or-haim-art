'use client';

import { useEffect, useRef } from 'react';

const COUNT = 96; // frames in public/hero/d (every 2nd frame of the 8 second film, 1280x720)
const src = (i: number) => `/hero/d/${String(i).padStart(3, '0')}.webp`;
/** The painting itself, sharp, framed exactly like the film's last frame. The film fades into it. */
const END = '/hero/end.webp';
/** The film plays across this share of the section; the rest holds the finished painting for the words. */
const PLAY = 0.84;
/** On a phone the frame is cropped to the screen. Where to look, as a share of the frame's width, through the film. */
const PHONE_FOCUS: [number, number][] = [[0, 0.36], [0.25, 0.42], [0.45, 0.5], [1, 0.5]];
/** On a phone the picture sits a little higher, leaving room for the words under the painting. */
const PHONE_LIFT = 0.07;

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
 * The opening of the home page: scroll plays a film of a brush painting "Tree of Life".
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
    const frames: (HTMLImageElement | null)[] = Array(COUNT).fill(null);
    let dead = false;
    let raf = 0;
    let drawn = -1;
    let lastFocus = -1;
    let lastFade = -1;
    let endImg: HTMLImageElement | null = null;
    let w = 0, h = 0;

    const size = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.round(r.width * dpr);
      h = Math.round(r.height * dpr);
      canvas.width = w;
      canvas.height = h;
      drawn = -1;
    };

    const stage = section.firstElementChild as HTMLElement;
    // 0 when the stage first sticks under the header, 1 when the section has scrolled past it.
    const progress = () => {
      const stick = parseFloat(getComputedStyle(stage).top) || 0;
      const travel = section.offsetHeight - stage.offsetHeight;
      return Math.min(1, Math.max(0, (stick - section.getBoundingClientRect().top) / Math.max(travel, 1)));
    };

    const draw = () => {
      raf = 0;
      if (dead) return;
      const p = reduce ? 1 : progress();
      section.style.setProperty('--p', p.toFixed(4));
      section.toggleAttribute('data-end', p > 0.9);
      const t = Math.min(1, p / PLAY);
      const want = Math.round(t * (COUNT - 1));
      // The nearest frame that has arrived, so a fast scroll never shows an empty stage.
      let i = want;
      while (i > 0 && !frames[i]) i--;
      const img = frames[i];
      if (!img) return;
      const focus = phone ? focusAt(t) : 0.5;
      // The last stretch of the film cross-fades into the sharp photograph of the painting.
      const fade = endImg ? Math.min(1, Math.max(0, (p - (PLAY - 0.03)) / 0.07)) : 0;
      if (i === drawn && Math.abs(focus - lastFocus) < 0.001 && Math.abs(fade - lastFade) < 0.004) return;
      // Cover the stage; on a phone, slide the crop to follow the brush, then the canvas.
      const paint = (im: HTMLImageElement) => {
        const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
        const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
        const dx = Math.min(0, Math.max(w - dw, w / 2 - focus * dw));
        ctx.drawImage(im, dx, (h - dh) / 2 - (phone ? PHONE_LIFT * h : 0), dw, dh);
      };
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0b0b0c';
      ctx.fillRect(0, 0, w, h);
      if (fade < 1) paint(img);
      if (endImg && fade > 0) {
        ctx.globalAlpha = fade;
        paint(endImg);
        ctx.globalAlpha = 1;
      }
      drawn = i;
      lastFocus = focus;
      lastFade = fade;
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
    const load = (i: number) => fetchImg(src(i), (img) => { frames[i] = img; });

    size();
    // Without motion only the last frame is needed: the finished painting.
    const order = reduce ? [COUNT - 1] : Array.from({ length: COUNT }, (_, i) => i);
    (async () => {
      await load(order[0]);
      await fetchImg(END, (img) => { endImg = img; });
      // The rest load a few at a time, in film order, so the start is ready first.
      for (let k = 1; k < order.length && !dead; k += 6) {
        await Promise.all(order.slice(k, k + 6).map(load));
      }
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
