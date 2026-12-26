import Link from 'next/link';
import { pick, type Lang } from '@/core/content/types';
import { type Category, cost, getArtworks, getSettings, getUsedCategories } from '../content';
import { nis, t } from '../dict';
import { abs, categoryCopy, jsonLd } from '../seo';
import { GridTransition, MuseumView, ViewToggle } from './museum/MuseumView';
import { ArtCard, Splash } from './server';

/** The gallery wall: every painting, or one category on its own page. `view` opens the museum walk. */
export async function GalleryWall({ lang, current, view, at }: { lang: Lang; current?: Category; view?: string; at?: string }) {
  const d = t(lang).gallery;
  const [artworks, used, settings] = await Promise.all([getArtworks(), getUsedCategories(), getSettings()]);
  const shown = current ? artworks.filter((a) => a.category === current.id || a.category === current.slug) : artworks;
  const cat = current?.id;
  const words = current ? categoryCopy(current, lang) : { heading: d.title, text: d.text };
  const chip = (on: boolean) => `inline-flex min-h-[46px] items-center border-[1.5px] px-5 font-semibold ${on ? 'border-ink bg-ink text-wall' : 'border-line bg-card'}`;

  // The optional museum walk (?view=museum). The grid below stays the default.
  const gridHref = `/${lang}/gallery${current ? `/${current.slug}` : ''}`;
  const museumHref = `/${lang}/gallery?view=museum${cat ? `&cat=${cat}` : ''}`;
  // Only paintings with a dedicated museum image (the painting alone, no room around it) hang there.
  const hung = shown.filter((a) => a.museumImage);
  if (view === 'museum' && hung.length) {
    const cm = t(lang).art.cm;
    const works = hung.map((a) => {
      return {
        id: a.id,
        slug: a.slug,
        was: a.salePrice ? nis(a.price) : null,
        href: `/${lang}/art/${a.slug}`,
        title: pick(a.title, lang),
        meta: a.dimensions ? `${a.dimensions} ${cm}` : '',
        price: nis(cost(a)),
        sold: !a.originalAvailable,
        // Through the site's own image optimiser: same origin (safe for WebGL) and a sensible size.
        image: `/_next/image?url=${encodeURIComponent(a.museumImage!.url)}&w=1080&q=75`,
      };
    });
    // The same category chips as the grid, for the categories that have something hanging.
    const inMuseum = artworks.filter((a) => a.museumImage);
    const chips = [
      { label: d.all, href: `/${lang}/gallery?view=museum`, on: !cat },
      ...used.filter((c) => inMuseum.some((a) => a.category === c.id || a.category === c.slug)).map((c) => ({ label: pick(c.name, lang), href: `/${lang}/gallery?view=museum&cat=${c.id}`, on: cat === c.id })),
    ];
    // key: a different filter is a different walk, started afresh.
    return <MuseumView key={cat ?? 'all'} lang={lang} works={works} title={words.heading} gridHref={gridHref} museumHref={museumHref} chips={chips} at={at} />;
  }

  // Short, factual answers from the shop's own data, for buyers and for the assistants they ask.
  const g = d.guide;
  const art = t(lang).art;
  const prices = artworks.filter((a) => a.originalAvailable).map(cost);
  const guide: [string, string][] = [
    [g.original, g.originalText],
    [g.price, g.priceText(nis(Math.min(...prices)), nis(Math.max(...prices)))],
    [g.includes, `${art.cert}. ${art.frame}.`],
    [g.delivery, pick(settings.delivery, lang)],
  ];

  return (
    <div className="oh-deco">
      <GridTransition />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: words.heading,
              description: words.text,
              url: abs(gridHref),
              inLanguage: lang,
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: shown.length,
                itemListElement: shown.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: pick(a.title, lang), url: abs(`/${lang}/art/${a.slug}`) })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: pick(settings.siteName, lang), item: abs(`/${lang}`) },
                { '@type': 'ListItem', position: 2, name: t(lang).nav.gallery, item: abs(`/${lang}/gallery`) },
                ...(current ? [{ '@type': 'ListItem', position: 3, name: words.heading, item: abs(gridHref) }] : []),
              ],
            },
          ],
        })}
      />
      <Splash v="b" at="top" />
      <div className="wrap pb-[clamp(20px,3vw,40px)] pt-[clamp(36px,5vw,72px)]">
        <span className="eyebrow">{d.eyebrow}</span>
        <h1 className="serif text-[clamp(52px,8vw,120px)] font-bold">{words.heading}</h1>
        <p className="mt-4 max-w-[32em] text-[21px] text-mute">{words.text}</p>
      </div>
      <div className="wrap">
        <div className="mb-9 flex flex-wrap gap-2">
          <Link href={`/${lang}/gallery`} scroll={false} aria-current={!cat ? 'page' : undefined} className={chip(!cat)}>{d.all}</Link>
          {used.map((c) => (
            <Link key={c.id} href={`/${lang}/gallery/${c.slug}`} scroll={false} aria-current={cat === c.id ? 'page' : undefined} className={chip(cat === c.id)}>{pick(c.name, lang)}</Link>
          ))}
          {hung.length > 0 && <ViewToggle lang={lang} museum={false} gridHref={gridHref} museumHref={museumHref} className="ms-auto" />}
        </div>
        {shown.length ? (
          <div className="grid grid-cols-2 gap-x-[clamp(16px,2.2vw,36px)] gap-y-12 lg:grid-cols-3">
            {shown.map((a) => <ArtCard key={a.id} a={a} lang={lang} categories={used} morph as="h2" />)}
          </div>
        ) : (
          <p className="text-mute">{d.none}</p>
        )}
      </div>
      {!current && prices.length > 0 && (
        <section className="wrap pt-[clamp(56px,7vw,112px)]">
          <h2 className="serif mb-8 text-[clamp(32px,4vw,56px)]">{g.title}</h2>
          <div className="grid gap-x-[clamp(24px,4vw,64px)] gap-y-8 md:grid-cols-2">
            {guide.map(([title, text]) => (
              <div key={title}>
                <h3 className="mb-1.5 text-[21px] font-semibold">{title}</h3>
                <p className="max-w-[34em] text-mute">{text}</p>
              </div>
            ))}
            <div>
              <h3 className="mb-1.5 text-[21px] font-semibold">{g.none}</h3>
              <p className="max-w-[34em] text-mute">{g.noneText} <Link className="oh-link text-ink" href={`/${lang}/commission`}>{t(lang).home.toCommission}</Link></p>
            </div>
          </div>
        </section>
      )}
      {/* Not behind the guide: words on top of paint are hard to read. */}
      {current && <Splash v="c" at="bottom" />}
    </div>
  );
}
