import type { Metadata } from 'next';
import Link from 'next/link';
import { pick, type Lang } from '@/core/content/types';
import { ArtCard, Splash } from '@/site/components/server';
import { GridTransition, MuseumView, ViewToggle } from '@/site/components/museum/MuseumView';
import { cost, getArtworks, getCategories } from '@/site/content';
import { pageMeta } from '@/site/seo';
import { nis, t } from '@/site/dict';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ cat?: string; view?: string; at?: string }> };


export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMeta((await params).lang as Lang, '/gallery', 'gallery');
}

export default async function Gallery({ params, searchParams }: Props) {
  const lang = (await params).lang as Lang;
  const { cat, view, at } = await searchParams;
  const d = t(lang).gallery;
  const [artworks, categories] = await Promise.all([getArtworks(), getCategories()]);
  // Only categories that have paintings are offered, so no filter leads to an empty wall.
  const used = categories.filter((c) => artworks.some((a) => a.category === c.id));
  const shown = cat ? artworks.filter((a) => a.category === cat) : artworks;
  const chip = (on: boolean) => `inline-flex min-h-[46px] items-center border-[1.5px] px-5 font-semibold ${on ? 'border-ink bg-ink text-wall' : 'border-line bg-card'}`;

  // The optional museum walk (?view=museum). The grid below stays the default.
  const gridHref = `/${lang}/gallery${cat ? `?cat=${cat}` : ''}`;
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
      ...used.filter((c) => inMuseum.some((a) => a.category === c.id)).map((c) => ({ label: pick(c.name, lang), href: `/${lang}/gallery?view=museum&cat=${c.id}`, on: cat === c.id })),
    ];
    // key: a different filter is a different walk, started afresh.
    return <MuseumView key={cat ?? 'all'} lang={lang} works={works} title={d.title} gridHref={gridHref} museumHref={museumHref} chips={chips} at={at} />;
  }

  return (
    <div className="oh-deco">
      <GridTransition />
      <Splash v="b" at="top" />
      <div className="wrap pb-[clamp(20px,3vw,40px)] pt-[clamp(36px,5vw,72px)]">
        <span className="eyebrow">{d.eyebrow}</span>
        <h1 className="serif text-[clamp(52px,8vw,120px)] font-bold">{d.title}</h1>
        <p className="mt-4 max-w-[32em] text-[21px] text-mute">{d.text}</p>
      </div>
      <div className="wrap">
        <div className="mb-9 flex flex-wrap gap-2">
          <Link href={`/${lang}/gallery`} scroll={false} aria-current={!cat ? 'true' : undefined} className={chip(!cat)}>{d.all}</Link>
          {used.map((c) => (
            <Link key={c.id} href={`/${lang}/gallery?cat=${c.id}`} scroll={false} aria-current={cat === c.id ? 'true' : undefined} className={chip(cat === c.id)}>{pick(c.name, lang)}</Link>
          ))}
          {hung.length > 0 && <ViewToggle lang={lang} museum={false} gridHref={gridHref} museumHref={museumHref} className="ms-auto" />}
        </div>
        {shown.length ? (
          <div className="grid grid-cols-2 gap-x-[clamp(16px,2.2vw,36px)] gap-y-12 lg:grid-cols-3">
            {shown.map((a) => <ArtCard key={a.id} a={a} lang={lang} categories={categories} morph />)}
          </div>
        ) : (
          <p className="text-mute">{d.none}</p>
        )}
      </div>
      <Splash v="c" at="bottom" />
    </div>
  );
}
