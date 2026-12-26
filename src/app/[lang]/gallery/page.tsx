import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import type { Lang } from '@/core/content/types';
import { GalleryWall } from '@/site/components/GalleryWall';
import { getUsedCategories } from '@/site/content';
import { pageMeta } from '@/site/seo';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ cat?: string; view?: string; at?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMeta((await params).lang as Lang, '/gallery', 'gallery');
}

export default async function Gallery({ params, searchParams }: Props) {
  const lang = (await params).lang as Lang;
  const { cat, view, at } = await searchParams;
  const current = cat ? (await getUsedCategories()).find((c) => c.id === cat || c.slug === cat) : undefined;
  // Each category has its own page now; old filter links lead there.
  if (current && view !== 'museum') permanentRedirect(`/${lang}/gallery/${current.slug}`);
  return <GalleryWall lang={lang} current={current} view={view} at={at} />;
}
