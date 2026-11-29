import type { MetadataRoute } from 'next';
import { getArtworks } from '@/site/content';
import { abs } from '@/site/seo';

/** Every public page in both languages, each pointing at its twin, plus every painting with its pictures. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const twin = (path: string) => ({ languages: { he: abs(`/he${path}`), en: abs(`/en${path}`) } });
  const pages: [string, number, MetadataRoute.Sitemap[number]['changeFrequency']][] = [
    ['', 1, 'weekly'],
    ['/gallery', 0.9, 'weekly'],
    ['/commission', 0.8, 'monthly'],
    ['/about', 0.6, 'monthly'],
    ['/faq', 0.5, 'monthly'],
  ];
  const fixed = pages.flatMap(([path, priority, changeFrequency]) =>
    (['he', 'en'] as const).map((lang) => ({
      url: abs(`/${lang}${path}`),
      lastModified: now,
      changeFrequency,
      priority: lang === 'he' ? priority : Math.round(priority * 80) / 100,
      alternates: twin(path),
    })),
  );
  const artworks = await getArtworks();
  const art = artworks.flatMap((a) =>
    (['he', 'en'] as const).map((lang) => ({
      url: abs(`/${lang}/art/${a.slug}`),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: lang === 'he' ? 0.8 : 0.6,
      alternates: twin(`/art/${a.slug}`),
      images: a.media.filter((m) => m.type === 'image').map((m) => abs(m.url)),
    })),
  );
  return [...fixed, ...art];
}
