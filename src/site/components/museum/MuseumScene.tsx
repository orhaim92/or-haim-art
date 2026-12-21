'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AdditiveBlending, BackSide, CanvasTexture, Color, CylinderGeometry, Fog, Group, type Material, Mesh, MeshBasicMaterial,
  PerspectiveCamera, PlaneGeometry, Raycaster, RingGeometry, Scene, SRGBColorSpace, type Texture, TextureLoader, Vector2,
  Vector3, WebGLRenderer,
} from 'three';
import type { Lang } from '@/core/content/types';
import type { Dict } from '../../dict';

/**
 * The museum walk: a ring-shaped corridor with the paintings on its outer wall.
 * "Walking" is one number, the angle along the ring. Only a handful of painting slots exist; they
 * are moved around the visitor and re-used, so any number of paintings loads lazily and the
 * corridor never ends. Loaded only when the visitor picks the museum view (three.js stays out of
 * every other page).
 */

export interface MuseumWork {
  href: string;
  title: string;
  meta: string;
  price: string;
  sold: boolean;
  image: string | null;
}

interface Props {
  works: MuseumWork[];
  lang: Lang;
  d: Dict['gallery']['museum'];
  soldText: string;
  onOpen: (href: string) => void;
  onUnavailable: () => void;
}

const R_OUT = 12; // outer wall
const R_IN = 7.4; // inner wall
const R_CAM = 9.7; // the circle the visitor walks on
const WALL_H = 3.6;
const EYE = 1.55;
const ART_Y = 1.58;
const ART_H = 1.45;
const ART_MAX_W = 1.75;
const STEP = 2.5 / R_OUT; // angle between two paintings
const VIEW = 0.3; // the visitor stands this far (angle) before the painting they look at
const SLOTS = 15;
const BEHIND = 4;
const LABEL_W = 0.56;
const LABEL_H = 0.35;
const INTRO_SECONDS = 4.2;
const INTRO_FROM = 1.7;
const WALL = 0x19191c;
const DARK = 0x0b0b0c;

const mod = (n: number, m: number) => ((n % m) + m) % m;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

interface Slot {
  pivot: Group;
  art: Mesh<PlaneGeometry, MeshBasicMaterial>;
  label: Mesh<PlaneGeometry, MeshBasicMaterial>;
  idx: number; // position along the corridor (any integer)
  work: number; // index into works, -1 = empty wall
  labelFor: number;
  w: number;
  h: number;
}

/** A soft warm pool of light, drawn once and used behind every painting and on the floor. */
function spotTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,238,214,1)');
  grad.addColorStop(0.35, 'rgba(255,232,204,0.5)');
  grad.addColorStop(0.7, 'rgba(255,228,196,0.12)');
  grad.addColorStop(1, 'rgba(255,228,196,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function labelTexture(work: MuseumWork, lang: Lang, font: string, soldText: string): CanvasTexture {
  const W = 640;
  const H = 400;
  const pad = 46;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ede9e3';
  g.fillRect(0, 0, W, H);
  const rtl = lang === 'he';
  g.direction = rtl ? 'rtl' : 'ltr';
  g.textAlign = rtl ? 'right' : 'left';
  g.textBaseline = 'alphabetic';
  const x = rtl ? W - pad : pad;

  // Title, wrapped to two lines at most.
  g.fillStyle = '#0b0b0c';
  g.font = `700 50px ${font}`;
  const lines: string[] = [];
  let line = '';
  for (const word of work.title.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > W - pad * 2) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > 2) lines.splice(2, lines.length - 2, `${lines[1]}…`);
  let y = pad + 48;
  for (const l of lines) {
    g.fillText(l, x, y, W - pad * 2);
    y += 60;
  }

  g.fillStyle = '#5d5953';
  g.font = `400 32px ${font}`;
  if (work.meta) g.fillText(work.meta, x, y + 6, W - pad * 2);

  g.fillStyle = work.sold ? '#8a4a2a' : '#0b0b0c';
  g.font = `600 38px ${font}`;
  g.fillText(work.sold ? soldText : work.price, x, H - pad, W - pad * 2);

  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export default function MuseumScene({ works, lang, d, soldText, onOpen, onUnavailable }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const api = useRef<{ step: (n: number) => void; leave: () => void }>({ step: () => {}, leave: () => {} });
  const [focused, setFocused] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [touch, setTouch] = useState(false);
  // Latest callbacks without restarting the scene.
  const cb = useRef({ onOpen, onUnavailable });
  cb.current = { onOpen, onUnavailable };

  useEffect(() => {
    const el = host.current;
    if (!el || !works.length) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      cb.current.onUnavailable();
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    setTouch(coarse);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const canvas = renderer.domElement;
    canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;outline:none';
    canvas.setAttribute('aria-hidden', 'true');
    el.appendChild(canvas);

    const scene = new Scene();
    scene.background = new Color(DARK);
    scene.fog = new Fog(DARK, 8, 24);
    const camera = new PerspectiveCamera(62, 1, 0.1, 60);

    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(x: T): T => {
      disposables.push(x);
      return x;
    };
    const flat = (color: number, extra: object = {}) => keep(new MeshBasicMaterial({ color, toneMapped: false, ...extra }));

    // ---- the room: two open cylinders, a floor, a ceiling and a skirting line
    const outer = new Mesh(keep(new CylinderGeometry(R_OUT, R_OUT, WALL_H, 128, 1, true)), flat(WALL, { side: BackSide }));
    outer.position.y = WALL_H / 2;
    const inner = new Mesh(keep(new CylinderGeometry(R_IN, R_IN, WALL_H, 96, 1, true)), flat(0x121214));
    inner.position.y = WALL_H / 2;
    const ringGeo = keep(new RingGeometry(R_IN - 0.2, R_OUT + 0.2, 128));
    const floor = new Mesh(ringGeo, flat(0x0e0e10));
    floor.rotation.x = -Math.PI / 2;
    const ceiling = new Mesh(ringGeo, flat(DARK));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = WALL_H;
    const skirting = new Mesh(keep(new CylinderGeometry(R_OUT - 0.01, R_OUT - 0.01, 0.09, 128, 1, true)), flat(0x2b2b2f, { side: BackSide }));
    skirting.position.y = 0.045;
    scene.add(outer, inner, floor, ceiling, skirting);
    const room = [outer, inner, floor, ceiling, skirting];

    // ---- painting slots
    const spot = keep(spotTexture());
    const plane = keep(new PlaneGeometry(1, 1));
    const glowAngle = 3.6 / R_OUT;
    const glowGeo = keep(new CylinderGeometry(R_OUT - 0.025, R_OUT - 0.025, 3.3, 20, 1, true, -glowAngle / 2, glowAngle));
    const glowMat = flat(0xffffff, { map: spot, transparent: true, opacity: 0.34, blending: AdditiveBlending, depthWrite: false, side: BackSide });
    const poolMat = flat(0xffffff, { map: spot, transparent: true, opacity: 0.1, blending: AdditiveBlending, depthWrite: false });

    const slots: Slot[] = [];
    for (let i = 0; i < SLOTS; i++) {
      const pivot = new Group();
      const glow = new Mesh(glowGeo, glowMat);
      glow.position.y = 1.85;
      const pool = new Mesh(plane, poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(0, 0.012, R_OUT - 1.15);
      pool.scale.set(2.6, 2.1, 1);
      // alphaTest: a diptych is one image with a see-through gap between its two canvases.
      const art = new Mesh(plane, flat(0x18181b, { alphaTest: 0.5 }));
      art.rotation.y = Math.PI;
      art.position.set(0, ART_Y, R_OUT - 0.07);
      const label = new Mesh(plane, flat(0xede9e3));
      label.scale.set(LABEL_W, LABEL_H, 1);
      label.visible = false;
      pivot.add(glow, pool, art, label);
      pivot.visible = false;
      scene.add(pivot);
      slots.push({ pivot, art, label, idx: NaN, work: -1, labelFor: -1, w: 1.16, h: ART_H });
    }
    const arts = slots.map((s) => s.art);

    const size = (s: Slot, w: number, h: number) => {
      s.w = w;
      s.h = h;
      s.art.scale.set(w, h, 1);
      // The label hangs to the right of the painting, low, following the curve of the wall.
      const r = R_OUT - 0.05;
      const phi = (w / 2 + 0.12 + LABEL_W / 2) / r;
      s.label.position.set(-Math.sin(phi) * r, ART_Y - h / 2 + LABEL_H / 2 + 0.02, Math.cos(phi) * r);
      s.label.rotation.y = Math.PI - phi;
    };

    // ---- textures: loaded on first use, kept for the visit, released on the way out
    let gone = false;
    const loader = new TextureLoader();
    loader.setCrossOrigin('anonymous');
    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const images = new Map<string, { tex: Texture | null; wait: ((t: Texture) => void)[] }>();
    const image = (url: string, done: (t: Texture) => void) => {
      const hit = images.get(url);
      if (hit) {
        if (hit.tex) done(hit.tex);
        else hit.wait.push(done);
        return;
      }
      const entry: { tex: Texture | null; wait: ((t: Texture) => void)[] } = { tex: null, wait: [done] };
      images.set(url, entry);
      loader.load(url, (tex) => {
        if (gone) return tex.dispose();
        tex.colorSpace = SRGBColorSpace;
        tex.anisotropy = maxAniso;
        entry.tex = tex;
        entry.wait.splice(0).forEach((f) => f(tex));
      });
    };
    const labels = new Map<number, CanvasTexture>();
    let font = '';

    // With only a few paintings the wall keeps some gaps, so the same painting is not hung twice in view.
    const period = Math.max(works.length, 8);
    const place = (s: Slot, idx: number) => {
      s.idx = idx;
      s.pivot.rotation.y = idx * STEP;
      const wi = mod(idx, period);
      if (wi >= works.length) {
        s.work = -1;
        s.pivot.visible = false;
        return;
      }
      s.pivot.visible = true;
      if (s.work === wi) return;
      s.work = wi;
      const work = works[wi];
      const mat = s.art.material;
      mat.map = null;
      mat.color.set(0x18181b);
      mat.needsUpdate = true;
      size(s, 1.16, ART_H);
      if (work.image) {
        image(work.image, (tex) => {
          if (s.work !== wi) return;
          const img = tex.image as { width: number; height: number };
          const ratio = img.width / img.height || 1;
          let h = ART_H;
          let w = h * ratio;
          if (w > ART_MAX_W) {
            w = ART_MAX_W;
            h = w / ratio;
          }
          size(s, w, h);
          mat.map = tex;
          mat.color.set(work.sold ? 0xa6a6a6 : 0xffffff);
          mat.needsUpdate = true;
        });
      }
    };
    const dress = (s: Slot) => {
      if (!font || s.work < 0 || s.labelFor === s.work) return;
      let tex = labels.get(s.work);
      if (!tex) {
        tex = labelTexture(works[s.work], lang, font, soldText);
        tex.anisotropy = maxAniso;
        labels.set(s.work, tex);
      }
      s.labelFor = s.work;
      s.label.material.map = tex;
      s.label.material.color.set(0xffffff);
      s.label.material.needsUpdate = true;
      s.label.visible = true;
    };
    document.fonts.ready.then(() => {
      if (!gone) font = getComputedStyle(el).fontFamily || 'sans-serif';
    });

    // ---- walking
    const home = -VIEW;
    let target = home;
    let at = reduced ? home : home - INTRO_FROM;
    let intro = reduced ? 1 : 0;
    let vel = 0;
    let idle = 0;
    let focus: { idx: number; pos: Vector3; look: Vector3 } | null = null;
    let f = 0; // 0 walking, 1 standing in front of a painting
    let lastFocus: { pos: Vector3; look: Vector3 } | null = null;
    let portrait = false;
    const pointer = new Vector2(0, 0); // -1..1, for the small parallax and for picking
    let hoverDirty = false;
    let hover = -1;
    let inside = false;

    const endIntro = () => {
      if (intro < 1) {
        intro = 1;
        target = at;
        setReady(true);
      }
    };
    const leave = () => {
      if (!focus) return;
      focus = null;
      setFocused(null);
    };
    const step = (n: number) => {
      endIntro();
      leave();
      vel = 0;
      idle = 0;
      target = (Math.round((target + VIEW) / STEP) + n) * STEP - VIEW;
    };
    api.current = { step, leave };

    const stand = (s: Slot) => {
      endIntro();
      vel = 0;
      const theta = s.idx * STEP;
      const half = (camera.fov * Math.PI) / 360;
      // On a phone the title sits over the top of the view and the info panel over the bottom:
      // stand far enough back for the whole painting to fit in the free band between them.
      const free = portrait ? clamp((el.clientHeight - 130 - 150) / el.clientHeight, 0.4, 1) : 1;
      const dist = clamp(Math.max(s.h / 2 / Math.tan(half) / free, s.w / 2 / (Math.tan(half) * camera.aspect)) * (portrait ? 1.12 : 1.32), 1.5, R_OUT - R_IN - 0.5);
      const r = R_OUT - 0.07 - dist;
      focus = {
        idx: s.idx,
        pos: new Vector3(Math.sin(theta) * r, ART_Y, Math.cos(theta) * r),
        look: new Vector3(Math.sin(theta) * R_OUT, ART_Y, Math.cos(theta) * R_OUT),
      };
      lastFocus = focus;
      target = theta - VIEW;
      setFocused(s.work);
    };

    // ---- input
    const ray = new Raycaster();
    const pick = (): Slot | null => {
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects([...arts, ...room], false)[0];
      if (!hit) return null;
      return slots.find((s) => s.art === hit.object && s.work >= 0 && s.pivot.visible) ?? null;
    };
    const aim = (e: PointerEvent | MouseEvent) => {
      const b = canvas.getBoundingClientRect();
      pointer.set(((e.clientX - b.left) / b.width) * 2 - 1, -(((e.clientY - b.top) / b.height) * 2 - 1));
      if (pill.current) pill.current.style.transform = `translate(${e.clientX - b.left + 16}px, ${e.clientY - b.top + 18}px)`;
    };
    const showPill = (text: string | null) => {
      const p = pill.current;
      if (!p) return;
      p.style.opacity = text ? '1' : '0';
      if (text) p.textContent = text;
      canvas.style.cursor = text ? 'pointer' : 'grab';
    };

    let drag: { id: number; x: number; y: number; lastX: number; lastT: number; moved: number; v: number } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastT: e.timeStamp, moved: 0, v: 0 };
      vel = 0;
      idle = 0;
      if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        aim(e);
        inside = true;
        hoverDirty = true;
      }
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.lastX;
      drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y));
      if (drag.moved > 6) {
        endIntro();
        leave();
        const k = (portrait ? 0.0042 : 0.0024) * dx;
        target += k;
        const dt = Math.max(1, e.timeStamp - drag.lastT) / 1000;
        drag.v = drag.v * 0.6 + (k / dt) * 0.4;
        if (e.pointerType === 'mouse') canvas.style.cursor = 'grabbing';
      }
      drag.lastX = e.clientX;
      drag.lastT = e.timeStamp;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const was = drag;
      drag = null;
      idle = 0;
      canvas.style.cursor = 'grab';
      if (was.moved > 6) {
        if (!reduced && e.timeStamp - was.lastT < 80) vel = clamp(was.v, -1.6, 1.6);
        return;
      }
      aim(e);
      const s = pick();
      if (!s) return leave();
      if (focus && focus.idx === s.idx) cb.current.onOpen(works[s.work].href);
      else stand(s);
      hoverDirty = true;
    };
    const onCancel = () => {
      drag = null;
    };
    const onOut = () => {
      inside = false;
      hover = -1;
      pointer.set(0, 0);
      showPill(null);
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      endIntro();
      leave();
      idle = 0;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      target += 0.0011 * clamp(delta, -120, 120);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const forward = lang === 'he' ? 'ArrowLeft' : 'ArrowRight';
      const back = lang === 'he' ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === forward) step(1);
      else if (e.key === back) step(-1);
      else if (e.key === 'Escape' && focus) leave();
      else return;
      e.preventDefault();
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onCancel);
    canvas.addEventListener('pointerleave', onOut);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    const onLost = (e: Event) => e.preventDefault();
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.style.cursor = 'grab';

    // ---- size
    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      portrait = w / h < 0.9;
      camera.fov = portrait ? 74 : 62;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(el);

    // ---- every frame
    const pos = new Vector3();
    const look = new Vector3();
    const smooth = new Vector2(0, 0);
    let raf = 0;
    let last = performance.now();
    let time = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      time += dt;

      if (intro < 1) {
        intro = Math.min(1, intro + dt / INTRO_SECONDS);
        at = home - INTRO_FROM * Math.pow(1 - intro, 3);
        if (intro >= 1) setReady(true);
      } else {
        if (vel) {
          target += vel * dt;
          vel *= Math.exp(-3.2 * dt);
          if (Math.abs(vel) < 0.004) vel = 0;
        }
        idle += dt;
        // A very slow stroll when nobody touches anything.
        if (!reduced && !focus && !drag && hover < 0 && idle > 6) target += 0.006 * dt;
        at += (target - at) * Math.min(1, 2.4 * dt);
      }

      const base = Math.floor(at / STEP);
      for (let k = 0; k < SLOTS; k++) {
        const idx = base - BEHIND + k;
        const s = slots[mod(idx, SLOTS)];
        if (s.idx !== idx) place(s, idx);
        dress(s);
      }

      // Walking pose: on the circle, looking a little ahead and towards the paintings.
      const bob = reduced ? 0 : 0.012 * Math.sin(1.4 * time);
      smooth.lerp(pointer, Math.min(1, 3 * dt));
      const px = inside && !reduced ? smooth.x : 0;
      const py = inside && !reduced ? smooth.y : 0;
      pos.set(Math.sin(at) * R_CAM, EYE + bob, Math.cos(at) * R_CAM);
      const ahead = at + (portrait ? 0.3 : 0.34);
      const lr = (portrait ? 11.6 : 10.5) + px * 0.7;
      look.set(Math.sin(ahead) * lr, EYE + (portrait ? -0.05 : 0) + py * 0.25, Math.cos(ahead) * lr);

      f += ((focus ? 1 : 0) - f) * Math.min(1, 4 * dt);
      if (f > 0.001 && lastFocus) {
        const e = f * f * (3 - 2 * f);
        pos.lerp(lastFocus.pos, e);
        look.lerp(lastFocus.look, e);
      }
      camera.position.copy(pos);
      camera.lookAt(look);

      if (hoverDirty && !drag) {
        hoverDirty = false;
        const s = inside ? pick() : null;
        hover = s ? s.idx : -1;
        showPill(s ? (focus && focus.idx === s.idx ? d.open : d.closer) : null);
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('keydown', onKey);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onCancel);
      canvas.removeEventListener('pointerleave', onOut);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('webglcontextlost', onLost);
      images.forEach((e) => e.tex?.dispose());
      labels.forEach((t) => t.dispose());
      slots.forEach((s) => {
        (s.art.material as Material).dispose();
        (s.label.material as Material).dispose();
      });
      disposables.forEach((x) => x.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      api.current = { step: () => {}, leave: () => {} };
    };
  }, [works, lang, d, soldText]);

  const work = focused === null ? null : works[focused];
  const round = 'grid h-12 w-12 place-items-center rounded-full border border-line bg-wall/80 text-ink backdrop-blur transition-colors hover:border-ink';
  const arrow = (dir: 'prev' | 'next') => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={(dir === 'next') === (lang === 'he') ? '' : '-scale-x-100'}>
      <path d="M14.5 5 7.5 12l7 7" />
    </svg>
  );

  return (
    <>
      <div ref={host} className="absolute inset-0" />
      <div ref={pill} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-[2] whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-wall opacity-0 transition-opacity duration-150" />

      <div className={`absolute inset-x-0 bottom-0 z-[2] flex items-end justify-end gap-4 p-4 transition-opacity duration-700 sm:p-6 ${ready ? 'opacity-100' : 'opacity-0'} pointer-events-none`}>
        {work ? (
          <div className="pointer-events-auto flex max-w-full flex-col gap-x-5 gap-y-2.5 border border-line bg-wall/85 px-4 py-3 backdrop-blur max-sm:w-full sm:flex-row sm:items-center sm:px-5 sm:py-4" aria-live="polite">
            <div className="min-w-0 sm:flex-1">
              <div className="text-[17px] font-semibold leading-snug sm:text-[18px]">{work.title}</div>
              <div className="text-[15px] text-mute">{[work.meta, work.sold ? soldText : work.price].filter(Boolean).join(' · ')}</div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => api.current.leave()} className="inline-flex min-h-[38px] items-center border-[1.5px] border-line px-3.5 text-[15px] font-semibold hover:border-ink sm:min-h-[46px] sm:px-4 sm:text-base">{d.back}</button>
              <button type="button" onClick={() => onOpen(work.href)} className="inline-flex min-h-[38px] items-center border-[1.5px] border-ink bg-ink px-3.5 text-[15px] font-semibold text-wall sm:min-h-[46px] sm:px-4 sm:text-base">{d.open}</button>
            </div>
          </div>
        ) : (
          <>
            <p className="me-auto ps-[76px] text-[14px] leading-relaxed text-mute max-sm:hidden">
              {(touch ? d.hintTouch : d.hint).map((l) => <span key={l} className="block">{l}</span>)}
            </p>
            <p className="me-auto ps-[70px] text-[13px] leading-snug text-mute sm:hidden">{(touch ? d.hintTouch : d.hint)[0]}</p>
            <div className="pointer-events-auto flex flex-none gap-2">
              <button type="button" aria-label={d.prev} title={d.prev} onClick={() => api.current.step(-1)} className={round}>{arrow('prev')}</button>
              <button type="button" aria-label={d.next} title={d.next} onClick={() => api.current.step(1)} className={round}>{arrow('next')}</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
