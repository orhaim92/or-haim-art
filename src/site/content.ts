import { list, single } from '@/core/content/store';
import type { Localized, Media } from '@/core/content/types';
import { SUBJECTS } from './subjects';

/** Typed access to this shop's content. Pages read from here, never from the store directly. */

export interface Artwork {
  id: string;
  slug: string;
  title: Localized;
  /** What the painting shows, in plain searchable words: "a lion painting". May be empty. */
  subject: Localized;
  description: Localized;
  category: string;
  dimensions: string;
  year: number | null;
  price: number;
  salePrice: number | null;
  originalAvailable: boolean;
  printsAvailable: boolean;
  featured: boolean;
  hidden: boolean;
  media: Media[];
  /** The painting alone, cut to its edges. Only paintings that have one hang in the museum view. */
  museumImage: Media | null;
  updatedAt: string;
}
export interface Category { id: string; slug: string; name: Localized }
export interface Hero { id: string; media: Media; focalX: number; focalY: number }
export interface Lifestyle { id: string; image: Media; caption: Localized }
export interface Review { id: string; name: string; text: Localized; rating: number; photo?: Media }
export interface Faq { id: string; question: Localized; answer: Localized }
export interface Settings {
  siteName: Localized; heroSubtitle: Localized; lead: Localized; aboutTeaser: Localized;
  commissionTitle: Localized; commissionText: Localized; bio: Localized;
  storyMain?: Media; storyImage2?: Media; storyImage3?: Media;
  commissionPageTitle: Localized; commissionMedia?: Media;
  whatsapp: string; instagram: string; facebook: string; delivery: Localized;
}

const num = (v: unknown): number | null => (v === null || v === undefined || v === '' ? null : Number(v));
/* eslint-disable @typescript-eslint/no-explicit-any */

export async function getArtworks(includeHidden = false): Promise<Artwork[]> {
  const rows = await list<any>('artworks');
  return rows
    .map((e) => ({
      id: e.id,
      slug: String(e.data.slug || e.id),
      title: e.data.title ?? { he: '', en: '' },
      subject: e.data.subject?.he ? e.data.subject : (SUBJECTS[e.data.slug] ?? { he: '', en: '' }),
      description: e.data.description ?? { he: '', en: '' },
      category: String(e.data.category ?? ''),
      dimensions: String(e.data.dimensions ?? ''),
      year: num(e.data.year),
      price: num(e.data.price) ?? 0,
      salePrice: num(e.data.salePrice),
      originalAvailable: !!e.data.originalAvailable,
      printsAvailable: !!e.data.printsAvailable,
      featured: !!e.data.featured,
      hidden: !!e.data.hidden,
      media: (e.data.media ?? []) as Media[],
      museumImage: e.data.museumImage?.url ? (e.data.museumImage as Media) : null,
      updatedAt: e.updatedAt,
    }))
    .filter((a) => includeHidden || !a.hidden);
}

/**
 * The paintings on the home page: the list chosen in the admin, in its order. Until that list
 * is saved for the first time, the paintings that carried the old "show on home page" switch.
 */
export async function getHomeArtworks(all: Artwork[]): Promise<Artwork[]> {
  const ids = (await single<any>('home')).data.artworks;
  if (!Array.isArray(ids)) return all.filter((a) => a.featured).slice(0, 4);
  return ids.map((id) => all.find((a) => a.id === id)).filter((a): a is Artwork => !!a).slice(0, 4);
}

export async function getArtwork(slug: string): Promise<Artwork | undefined> {
  return (await getArtworks()).find((a) => a.slug === slug);
}

export const cost = (a: Pick<Artwork, 'price' | 'salePrice'>) => a.salePrice || a.price;
export const mainImage = (a: Pick<Artwork, 'media'>) => a.media.find((m) => m.type === 'image') ?? a.media[0];

export async function getCategories(): Promise<Category[]> {
  return (await list<any>('categories')).map((e) => ({ id: e.id, slug: String(e.data.slug || e.id), name: e.data.name }));
}

/** Only the categories that have paintings, so no link leads to an empty wall. */
export async function getUsedCategories(): Promise<Category[]> {
  const [categories, artworks] = await Promise.all([getCategories(), getArtworks()]);
  return categories.filter((c) => artworks.some((a) => a.category === c.id || a.category === c.slug));
}

export async function getHero(): Promise<Hero[]> {
  return (await list<any>('hero'))
    .filter((e) => !e.data.hidden && e.data.media?.url)
    .map((e) => ({ id: e.id, media: e.data.media, focalX: Number(e.data.focalX ?? 50), focalY: Number(e.data.focalY ?? 50) }));
}

export async function getLifestyle(): Promise<Lifestyle[]> {
  return (await list<any>('lifestyle')).filter((e) => e.data.image?.url).map((e) => ({ id: e.id, image: e.data.image, caption: e.data.caption ?? { he: '', en: '' } }));
}

export async function getReviews(): Promise<Review[]> {
  return (await list<any>('reviews'))
    .filter((e) => e.data.active !== false)
    .map((e) => ({ id: e.id, name: e.data.name, text: e.data.text, rating: Number(e.data.rating ?? 5), photo: e.data.photo }));
}

export async function getFaq(): Promise<Faq[]> {
  return (await list<any>('faq')).map((e) => ({ id: e.id, question: e.data.question, answer: e.data.answer }));
}

export async function getSettings(): Promise<Settings> {
  return (await single<any>('settings')).data as Settings;
}
