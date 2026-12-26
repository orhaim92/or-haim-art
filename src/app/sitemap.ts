import type { MetadataRoute } from 'next';
import { getArtworks, getUsedCategories } from '@/site/content';
import { abs } from '@/site/seo';

/** Every public page in both languages, each pointing at its twin, plus every painting with its pictures. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [artworks, categories] = await Promise.all([getArtworks(), getUsedCategories()]);
  // Real change dates: a date that is always "now" teaches search engines to ignore it.
  const latest = (list: typeof artworks) => new Date(Math.max(...list.map((a) => Date.parse(a.updatedAt)), 0));
  const now = latest(artworks);
  const twin = (path: string) => ({ languages: { he: abs(`/he${path}`), en: abs(`/en${path}`), 'x-default': abs(`/he${path}`) } });
  const pages: [string, number, MetadataRoute.Sitemap[number]['changeFrequency']][] = [
    ['', 1, 'weekly'],
    ['/gallery', 0.9, 'weekly'],
    ['/commission', 0.8, 'monthly'],
    ['/about', 0.6, 'monthly'],
    ['/faq', 0.5, 'monthly'],
    ['/accessibility', 0.1, 'yearly'],
    ...categories.map((c): (typeof pages)[number] => [`/gallery/${c.slug}`, 0.8, 'weekly']),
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
  const art = artworks.flatMap((a) =>
    (['he', 'en'] as const).map((lang) => ({
      url: abs(`/${lang}/art/${a.slug}`),
      lastModified: new Date(a.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: lang === 'he' ? 0.8 : 0.6,
      alternates: twin(`/art/${a.slug}`),
      images: a.media.filter((m) => m.type === 'image').map((m) => abs(m.url)),
    })),
  );
  return [...fixed, ...art];
}
