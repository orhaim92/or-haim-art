import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pick, type Lang } from '@/core/content/types';
import { AddToCart } from '@/site/components/Cart';
import { MediaGallery } from '@/site/components/client';
import { ArtCard, Price } from '@/site/components/server';
import { getArtwork, getArtworks, getCategories, getSettings } from '@/site/content';
import { t, waLink } from '@/site/dict';

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const a = await getArtwork(decodeURIComponent(slug));
  if (!a) return {};
  return { title: `${pick(a.title, lang as Lang)} · ${lang === 'en' ? 'Or Haim Sabag' : 'אור חיים סבג'}`, description: pick(a.description, lang as Lang).slice(0, 160) };
}

export default async function ArtPage({ params }: Props) {
  const { lang: rawLang, slug } = await params;
  const lang = rawLang as Lang;
  const d = t(lang).art;
  const [a, all, categories, settings] = await Promise.all([getArtwork(decodeURIComponent(slug)), getArtworks(), getCategories(), getSettings()]);
  if (!a) notFound();
  const title = pick(a.title, lang);
  const cat = categories.find((c) => c.id === a.category);
  const others = all.filter((x) => x.id !== a.id && x.originalAvailable).slice(0, 3);

  return (
    <>
      <div className="wrap pt-6">
        <Link href={`/${lang}/gallery`} className="inline-flex min-h-11 items-center font-bold text-mute hover:text-ink">
          <span className="me-2 rtl:rotate-180">←</span>
          {d.back}
        </Link>
      </div>
      <div className="wrap grid items-start gap-[clamp(24px,4vw,72px)] pt-4 lg:grid-cols-[1.15fr_.85fr]">
        <MediaGallery media={a.media} alt={title} />
        <div className="grid gap-5 lg:sticky lg:top-28">
          <div>
            <span className="eyebrow">{[cat && pick(cat.name, lang), a.year].filter(Boolean).join(' · ')}</span>
            <h1 className="serif text-[clamp(44px,5vw,76px)] font-bold">{title}</h1>
            <div className="mt-2 text-[17px] text-mute">{[a.dimensions && `${a.dimensions} ${d.cm}`, d.medium].filter(Boolean).join(' · ')}</div>
          </div>
          <div className="serif text-[34px]">{a.originalAvailable ? <Price a={a} /> : d.sold}</div>
          {a.originalAvailable ? <AddToCart lang={lang} id={a.id} /> : <Link className="btn" href={`/${lang}/commission`}>{d.similar}</Link>}
          <a className="btn btn-line" target="_blank" rel="noopener" href={waLink(settings.whatsapp, d.askText(title))}>{d.ask}</a>
          {a.printsAvailable && <p className="bg-gold/15 p-4 font-semibold">{d.prints}</p>}
          <p className="whitespace-pre-line text-mute">{pick(a.description, lang)}</p>
          <ul className="grid gap-2.5 border-t border-line pt-5 text-[17px]">
            {[d.cert, d.frame, pick(settings.delivery, lang)].filter(Boolean).map((line) => (
              <li key={line} className="grid grid-cols-[22px_minmax(0,1fr)] gap-2.5">
                <span className="mt-[11px] h-2 w-2 rounded-full bg-gold" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {others.length > 0 && (
        <section className="pt-[clamp(56px,7vw,112px)]">
          <div className="wrap">
            <h2 className="serif mb-10 text-[clamp(36px,5vw,68px)]">{d.more}</h2>
            <div className="grid grid-cols-2 gap-x-[clamp(16px,2.2vw,36px)] gap-y-12 lg:grid-cols-3">
              {others.map((x) => <ArtCard key={x.id} a={x} lang={lang} categories={categories} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
