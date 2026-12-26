import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Lang } from '@/core/content/types';
import { GalleryWall } from '@/site/components/GalleryWall';
import { getUsedCategories } from '@/site/content';
import { categoryCopy, pageMeta } from '@/site/seo';

type Props = { params: Promise<{ lang: string; category: string }> };

const find = async (slug: string) => (await getUsedCategories()).find((c) => c.slug === decodeURIComponent(slug));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, category } = await params;
  const c = await find(category);
  return c ? pageMeta(lang as Lang, `/gallery/${c.slug}`, categoryCopy(c, lang as Lang)) : {};
}

/** One subject on its own page ("animal paintings"), so people who search for it can land on it. */
export default async function CategoryGallery({ params }: Props) {
  const { lang, category } = await params;
  const current = await find(category);
  if (!current) notFound();
  return <GalleryWall lang={lang as Lang} current={current} />;
}
