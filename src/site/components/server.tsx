import Image from 'next/image';
import Link from 'next/link';
import { pick, type Lang } from '@/core/content/types';
import { type Artwork, type Category, type Settings, cost, mainImage } from '../content';
import { nis, t, waLink } from '../dict';
import { CartButton } from './Cart';
import { LangSwitch, NavLinks, Newsletter } from './client';

export function SiteHeader({ lang, settings }: { lang: Lang; settings: Settings }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-wall/90 backdrop-blur-md">
      <div className="wrap flex h-20 items-center justify-between gap-4">
        <Link href={`/${lang}`} className="serif text-[22px] font-bold sm:text-[26px]">
          {pick(settings.siteName, lang)}
          <small className="-mt-0.5 block font-sans text-[11px] font-semibold tracking-[0.2em] text-gold">ORIGINAL ACRYLIC ART</small>
        </Link>
        <NavLinks lang={lang} />
        <div className="flex items-center gap-1">
          <LangSwitch lang={lang} />
          <CartButton lang={lang} />
        </div>
      </div>
      <NavLinks lang={lang} mobile />
    </header>
  );
}

export function Price({ a }: { a: Pick<Artwork, 'price' | 'salePrice'> }) {
  return a.salePrice ? (
    <>
      <s className="me-2 font-normal text-mute">{nis(a.price)}</s>
      <span className="text-sale">{nis(a.salePrice)}</span>
    </>
  ) : (
    <>{nis(a.price)}</>
  );
}

export function ArtCard({ a, lang, categories }: { a: Artwork; lang: Lang; categories: Category[] }) {
  const d = t(lang).art;
  const img = mainImage(a);
  const cat = categories.find((c) => c.id === a.category);
  return (
    <Link href={`/${lang}/art/${a.slug}`} className="group grid content-start gap-3.5">
      <div className="relative aspect-[4/5] overflow-hidden bg-mat">
        {img?.type === 'image' && (
          <Image src={img.url} alt={pick(a.title, lang)} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className={`object-cover transition-transform duration-[900ms] group-hover:scale-[1.045] ${a.originalAvailable ? '' : 'opacity-80 grayscale-[.55]'}`} />
        )}
        {!a.originalAvailable ? (
          <span className="absolute start-3.5 top-3.5 bg-ink px-3.5 py-1 text-sm font-bold text-white">{d.soldFlag}</span>
        ) : a.salePrice ? (
          <span className="absolute start-3.5 top-3.5 bg-sale px-3.5 py-1 text-sm font-bold text-white">{d.sale}</span>
        ) : null}
      </div>
      <div>
        <h3 className="serif text-[21px] sm:text-[26px]">{pick(a.title, lang)}</h3>
        <div className="text-[15px] text-mute">{[a.dimensions && `${a.dimensions} ${d.cm}`, cat && pick(cat.name, lang)].filter(Boolean).join(' · ')}</div>
      </div>
      <div className="text-xl font-bold">{a.originalAvailable ? <Price a={a} /> : <span className="font-normal text-mute">{nis(cost(a))}</span>}</div>
    </Link>
  );
}

export function Stars({ n }: { n: number }) {
  return (
    <span aria-label={`${n}/5`} className="tracking-[0.15em] text-gold">
      {'★'.repeat(Math.max(0, Math.min(5, n)))}
      <span className="text-line">{'★'.repeat(5 - Math.max(0, Math.min(5, n)))}</span>
    </span>
  );
}

export function SiteFooter({ lang, settings }: { lang: Lang; settings: Settings }) {
  const d = t(lang);
  return (
    <footer className="mt-[clamp(56px,7vw,112px)] bg-ink text-[#bdb6a7]">
      <div className="wrap grid gap-10 py-14 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div className="grid content-start gap-4">
          <h3 className="serif text-[30px] text-white">{d.footer.newsTitle}</h3>
          <p>{d.footer.newsText}</p>
          <Newsletter lang={lang} />
        </div>
        <div>
          <b className="mb-2 block text-white">{d.footer.site}</b>
          {(['gallery', 'commission', 'about', 'faq'] as const).map((k) => (
            <Link key={k} href={`/${lang}/${k}`} className="block min-h-9 hover:text-white">{d.nav[k]}</Link>
          ))}
        </div>
        <div>
          <b className="mb-2 block text-white">{d.footer.contact}</b>
          <a className="block min-h-9 hover:text-white" target="_blank" rel="noopener" href={waLink(settings.whatsapp)}>{d.footer.whatsapp}</a>
          {settings.instagram && <a className="block min-h-9 hover:text-white" target="_blank" rel="noopener" href={settings.instagram}>{d.footer.instagram}</a>}
          {settings.facebook && <a className="block min-h-9 hover:text-white" target="_blank" rel="noopener" href={settings.facebook}>{d.footer.facebook}</a>}
        </div>
      </div>
      <div className="wrap border-t border-white/10 py-6 text-[15px]">
        © {new Date().getFullYear()} {pick(settings.siteName, lang)} · {d.footer.tagline}
      </div>
    </footer>
  );
}
