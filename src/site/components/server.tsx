import Image from 'next/image';
import Link from 'next/link';
import { siFacebook, siInstagram, siWhatsapp } from 'simple-icons';
import { pick, type Lang } from '@/core/content/types';
import { type Artwork, type Category, type Settings, cost, mainImage } from '../content';
import { nis, t, waLink } from '../dict';
import { categoryCopy } from '../seo';
import { A11yMenu } from './A11yMenu';
import { CartButton } from './Cart';
import { LangSwitch, MobileMenu, NavLinks, Newsletter } from './client';

export function SiteHeader({ lang, settings }: { lang: Lang; settings: Settings }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-wall">
      <div className="wrap flex h-14 items-center justify-between gap-4 lg:h-[68px]">
        <Link href={`/${lang}`} className="flex items-center" aria-label={pick(settings.siteName, lang)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-light-sm.webp" alt="" width={152} height={160} className="h-11 w-auto lg:h-[52px]" />
        </Link>
        <NavLinks lang={lang} />
        <div className="flex items-center gap-1">
          <LangSwitch lang={lang} />
          <A11yMenu lang={lang} />
          <CartButton lang={lang} />
          <MobileMenu lang={lang} />
        </div>
      </div>
    </header>
  );
}

export function Price({ a, lang }: { a: Pick<Artwork, 'price' | 'salePrice'>; lang: Lang }) {
  const d = t(lang).art;
  return a.salePrice ? (
    <>
      <span className="sr-only">{d.was} </span>
      <s className="me-2 font-normal text-mute">{nis(a.price)}</s>
      <span className="sr-only">{d.now} </span>
      <span className="text-sale">{nis(a.salePrice)}</span>
    </>
  ) : (
    <>{nis(a.price)}</>
  );
}

export function ArtCard({ a, lang, categories, morph, as: Title = 'h3' }: { a: Artwork; lang: Lang; categories: Category[]; morph?: boolean; as?: 'h2' | 'h3' }) {
  const d = t(lang).art;
  const img = mainImage(a);
  const cat = categories.find((c) => c.id === a.category);
  return (
    <Link href={`/${lang}/art/${a.slug}`} data-art={morph ? '' : undefined} className="group grid content-start gap-3.5">
      <div className="relative aspect-[4/5] overflow-hidden bg-mat">
        {img?.type === 'image' && (
          <Image src={img.url} alt={pick(a.subject, lang) || pick(a.title, lang)} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className={`object-cover transition-transform duration-[900ms] group-hover:scale-[1.045] ${a.originalAvailable ? '' : 'opacity-80 grayscale-[.55]'}`} />
        )}
        {!a.originalAvailable ? (
          <span className="absolute start-3.5 top-3.5 bg-black/75 px-3.5 py-1 text-sm font-bold text-white">{d.soldFlag}</span>
        ) : a.salePrice ? (
          <span className="absolute start-3.5 top-3.5 bg-sale px-3.5 py-1 text-sm font-bold text-black">{d.sale}</span>
        ) : null}
      </div>
      <div>
        <Title className="text-[18px] font-semibold leading-snug sm:text-[20px]">{pick(a.title, lang)}</Title>
        <div className="text-[15px] text-mute">{[a.dimensions && `${a.dimensions} ${d.cm}`, cat && pick(cat.name, lang)].filter(Boolean).join(' · ')}</div>
      </div>
      <div className="text-[17px] font-semibold tabular-nums">{a.originalAvailable ? <Price a={a} lang={lang} /> : <span className="font-normal text-mute">{nis(cost(a))}</span>}</div>
    </Link>
  );
}

/**
 * A paint splash from the opening film, laid behind a section so the dark wall is not empty.
 * Each splash has one straight edge (where the canvas was); that edge always sits on the screen edge.
 */
export function Splash({ v, at = 'top' }: { v: 'a' | 'b' | 'c' | 'd'; at?: 'top' | 'mid' | 'bottom' | 'above' | 'low' }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/brand/splash/${v}.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async" className={`oh-splash oh-splash--${v} oh-splash--${at}`} />;
}

export function Stars({ n, label }: { n: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="oh-stars">
      {'★'.repeat(Math.max(0, Math.min(5, n)))}
      <span className="oh-stars__off">{'★'.repeat(5 - Math.max(0, Math.min(5, n)))}</span>
    </span>
  );
}

/** One social network as its own logo. The name is kept for screen readers and as a tooltip. */
export function SocialLink({ href, icon, label }: { href: string; icon: { path: string; hex: string }; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener" aria-label={label} title={label} className="oh-social" style={{ '--brand': `#${icon.hex}` } as React.CSSProperties}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d={icon.path} />
      </svg>
    </a>
  );
}

export function SiteFooter({ lang, settings, categories }: { lang: Lang; settings: Settings; categories: Category[] }) {
  const d = t(lang);
  return (
    <footer className="mt-[clamp(56px,7vw,112px)] border-t border-line bg-card text-mute">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="grid content-start gap-4">
          <h2 className="serif text-[30px] text-white">{d.footer.newsTitle}</h2>
          <p>{d.footer.newsText}</p>
          <Newsletter lang={lang} />
        </div>
        <div>
          <h2 className="mb-2 font-bold text-white">{d.footer.site}</h2>
          {(['gallery', 'commission', 'about', 'faq'] as const).map((k) => (
            <Link key={k} href={`/${lang}/${k}`} className="block min-h-9 hover:text-white">{d.nav[k]}</Link>
          ))}
          <Link href={`/${lang}/accessibility`} className="block min-h-9 hover:text-white">{d.a11y.statement}</Link>
        </div>
        {categories.length > 0 && (
          <div>
            <h2 className="mb-2 font-bold text-white">{d.footer.subjects}</h2>
            {categories.map((c) => (
              <Link key={c.id} href={`/${lang}/gallery/${c.slug}`} className="block min-h-9 hover:text-white">{categoryCopy(c, lang).heading}</Link>
            ))}
          </div>
        )}
        <div>
          <h2 className="mb-3 font-bold text-white">{d.footer.contact}</h2>
          <div className="flex gap-3">
            <SocialLink href={waLink(settings.whatsapp)} icon={siWhatsapp} label={d.footer.whatsapp} />
            {settings.instagram && <SocialLink href={settings.instagram} icon={siInstagram} label={d.footer.instagram} />}
            {settings.facebook && <SocialLink href={settings.facebook} icon={siFacebook} label={d.footer.facebook} />}
          </div>
        </div>
      </div>
      <div className="wrap border-t border-white/10 py-6 text-[15px]">
        © {new Date().getFullYear()} {pick(settings.siteName, lang)} · {d.footer.tagline}
      </div>
    </footer>
  );
}
