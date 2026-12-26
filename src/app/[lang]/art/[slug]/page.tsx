import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pick, type Lang } from '@/core/content/types';
import { AddToCart } from '@/site/components/Cart';
import { MediaGallery } from '@/site/components/client';
import { ArtCard, Price } from '@/site/components/server';
import { cost, getArtwork, getArtworks, getCategories, getSettings, mainImage } from '@/site/content';
import { t, waLink } from '@/site/dict';
import { abs, categoryCopy, jsonLd, pageMeta } from '@/site/seo';

type Props = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<{ from?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const a = await getArtwork(decodeURIComponent(slug));
  if (!a) return {};
  const l = lang as Lang;
  const name = pick(a.title, l);
  const size = a.dimensions ? (l === 'he' ? ` ${a.dimensions} ס״מ` : ` ${a.dimensions} cm`) : '';
  // The name alone ("Color Explosion") is not what people search for, so what it shows comes with it.
  const subject = pick(a.subject, l) || (l === 'he' ? 'ציור אקריליק מקורי' : 'Original acrylic painting');
  const title = `${name} · ${subject}${size} | ${l === 'he' ? 'אור חיים סבג' : 'Or Haim Sabag'}`;
  const text = `${l === 'he' ? 'ציור מקורי באקריליק על קנבס.' : 'Original acrylic on canvas.'} ${pick(a.description, l)}`;
  const description = text.length > 158 ? `${text.slice(0, 155).replace(/\s+\S*$/, '')}…` : text;
  const img = mainImage(a);
  return pageMeta(l, `/art/${a.slug}`, { title, description }, img?.type === 'image' ? { url: img.url, alt: `${name}, ${subject}` } : undefined);
}

export default async function ArtPage({ params, searchParams }: Props) {
  const { lang: rawLang, slug } = await params;
  // A visitor who came from the museum walk goes back to it, in front of this painting.
  const fromMuseum = (await searchParams).from === 'museum';
  const lang = rawLang as Lang;
  const d = t(lang).art;
  const [a, all, categories, settings] = await Promise.all([getArtwork(decodeURIComponent(slug)), getArtworks(), getCategories(), getSettings()]);
  if (!a) notFound();
  const title = pick(a.title, lang);
  const cat = categories.find((c) => c.id === a.category);
  const others = all.filter((x) => x.id !== a.id && x.originalAvailable).slice(0, 3);

  const subject = pick(a.subject, lang);
  const images = a.media.filter((m) => m.type === 'image').map((m) => abs(m.url));
  return (
    <>
      {/* The painting as a product (price, availability) and its place in the site, for search engines. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': ['Product', 'VisualArtwork'],
              name: title,
              ...(subject ? { alternateName: subject } : {}),
              description: pick(a.description, lang),
              url: abs(`/${lang}/art/${a.slug}`),
              ...(cat ? { category: categoryCopy(cat, lang).heading } : {}),
              image: images,
              sku: a.slug,
              artMedium: lang === 'he' ? 'אקריליק על קנבס' : 'Acrylic on canvas',
              artform: lang === 'he' ? 'ציור' : 'Painting',
              ...(a.year ? { dateCreated: String(a.year) } : {}),
              ...(a.dimensions ? { size: `${a.dimensions} cm` } : {}),
              creator: { '@type': 'Person', '@id': abs('/#artist'), name: pick(settings.siteName, lang) },
              brand: { '@type': 'Brand', name: pick(settings.siteName, lang) },
              offers: {
                '@type': 'Offer',
                url: abs(`/${lang}/art/${a.slug}`),
                priceCurrency: 'ILS',
                price: cost(a),
                availability: a.originalAvailable ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
                itemCondition: 'https://schema.org/NewCondition',
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: pick(settings.siteName, lang), item: abs(`/${lang}`) },
                { '@type': 'ListItem', position: 2, name: t(lang).nav.gallery, item: abs(`/${lang}/gallery`) },
                ...(cat ? [{ '@type': 'ListItem', position: 3, name: categoryCopy(cat, lang).heading, item: abs(`/${lang}/gallery/${cat.slug}`) }] : []),
                { '@type': 'ListItem', position: cat ? 4 : 3, name: title, item: abs(`/${lang}/art/${a.slug}`) },
              ],
            },
          ],
        })}
      />
      <div className="wrap pt-6">
        <Link href={fromMuseum ? `/${lang}/gallery?view=museum&at=${encodeURIComponent(a.slug)}` : `/${lang}/gallery`} className="inline-flex min-h-11 items-center font-bold text-mute hover:text-ink">
          <span aria-hidden="true" className="me-2 rtl:rotate-180">←</span>
          {d.back}
        </Link>
      </div>
      <div className="wrap grid items-start gap-[clamp(24px,4vw,72px)] pt-4 lg:grid-cols-[1.15fr_.85fr]">
        <MediaGallery media={a.media} alt={[title, subject].filter(Boolean).join(', ')} lang={lang} />
        <div className="grid gap-5 lg:sticky lg:top-28">
          <div>
            <span className="eyebrow">{[cat && pick(cat.name, lang), a.year].filter(Boolean).join(' · ')}</span>
            <h1 className="serif text-[clamp(44px,5vw,76px)] font-bold">{title}</h1>
            {subject && <p className="mt-3 text-[20px]">{subject}</p>}
            <div className="mt-2 text-[17px] text-mute">{[a.dimensions && `${a.dimensions} ${d.cm}`, d.medium].filter(Boolean).join(' · ')}</div>
          </div>
          <div className="serif text-[34px]">{a.originalAvailable ? <Price a={a} lang={lang} /> : d.sold}</div>
          {a.originalAvailable ? <AddToCart lang={lang} id={a.id} /> : <Link className="btn" href={`/${lang}/commission`}>{d.similar}</Link>}
          <a className="btn btn-line" target="_blank" rel="noopener" href={waLink(settings.whatsapp, d.askText(title))}>{d.ask}</a>
          {a.printsAvailable && <p className="bg-gold/15 p-4 font-semibold">{d.prints}</p>}
          <p className="whitespace-pre-line text-mute">{pick(a.description, lang)}</p>
          <ul className="grid gap-2.5 border-t border-line pt-5 text-[17px]">
            {[d.cert, d.frame, pick(settings.delivery, lang)].filter(Boolean).map((line) => (
              <li key={line} className="grid grid-cols-[22px_minmax(0,1fr)] gap-2.5">
                <span aria-hidden="true" className="mt-[11px] h-2 w-2 rounded-full bg-gold" />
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
