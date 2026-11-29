import type { Metadata } from 'next';
import Link from 'next/link';
import { pick, type Lang } from '@/core/content/types';
import { ArtCard, Splash } from '@/site/components/server';
import { getArtworks, getCategories } from '@/site/content';
import { pageMeta } from '@/site/seo';
import { t } from '@/site/dict';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ cat?: string }> };


export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMeta((await params).lang as Lang, '/gallery', 'gallery');
}

export default async function Gallery({ params, searchParams }: Props) {
  const lang = (await params).lang as Lang;
  const { cat } = await searchParams;
  const d = t(lang).gallery;
  const [artworks, categories] = await Promise.all([getArtworks(), getCategories()]);
  // Only categories that have paintings are offered, so no filter leads to an empty wall.
  const used = categories.filter((c) => artworks.some((a) => a.category === c.id));
  const shown = cat ? artworks.filter((a) => a.category === cat) : artworks;
  const chip = (on: boolean) => `inline-flex min-h-[46px] items-center border-[1.5px] px-5 font-semibold ${on ? 'border-ink bg-ink text-wall' : 'border-line bg-card'}`;

  return (
    <div className="oh-deco">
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
        </div>
        {shown.length ? (
          <div className="grid grid-cols-2 gap-x-[clamp(16px,2.2vw,36px)] gap-y-12 lg:grid-cols-3">
            {shown.map((a) => <ArtCard key={a.id} a={a} lang={lang} categories={categories} />)}
          </div>
        ) : (
          <p className="text-mute">{d.none}</p>
        )}
      </div>
      <Splash v="c" at="bottom" />
    </div>
  );
}
