import { pick } from '@/core/content/types';
import { cost, getArtworks, getFaq, getSettings, getUsedCategories } from '@/site/content';
import { nis } from '@/site/dict';
import { abs, categoryCopy } from '@/site/seo';

export const dynamic = 'force-dynamic';

/** A plain summary of the shop for AI assistants: who, what is for sale, for how much, and how to buy. */
export async function GET() {
  const [s, artworks, categories, faq] = await Promise.all([getSettings(), getArtworks(), getUsedCategories(), getFaq()]);
  const line = (text: string) => text.replace(/\s+/g, ' ').trim();
  const works = (forSale: boolean) => artworks.filter((a) => a.originalAvailable === forSale).map((a) => {
    const facts = [pick(a.subject, 'en'), a.dimensions && `${a.dimensions} cm`, forSale ? nis(cost(a)) : 'sold'].filter(Boolean).join(', ');
    return `- [${pick(a.title, 'en')} / ${pick(a.title, 'he')}](${abs(`/en/art/${a.slug}`)}): ${facts}`;
  });
  const text = [
    `# ${pick(s.siteName, 'en')} (${pick(s.siteName, 'he')})`,
    '',
    `> ${line(pick(s.lead, 'en'))} One of a kind, sold directly by the artist, in Israel. Custom commissions are available.`,
    '',
    line(pick(s.delivery, 'en')),
    '',
    '## Pages',
    `- [All paintings for sale](${abs('/en/gallery')}) ([Hebrew](${abs('/he/gallery')}))`,
    ...categories.map((c) => `- [${categoryCopy(c, 'en').heading}](${abs(`/en/gallery/${c.slug}`)}) ([Hebrew](${abs(`/he/gallery/${c.slug}`)}))`),
    `- [Custom commissions](${abs('/en/commission')})`,
    `- [About the artist](${abs('/en/about')})`,
    `- [Questions and answers](${abs('/en/faq')})`,
    '',
    '## Paintings for sale',
    ...works(true),
    '',
    '## Sold paintings',
    ...works(false),
    '',
    '## Questions and answers',
    ...faq.flatMap((f) => [`### ${line(pick(f.question, 'en'))}`, line(pick(f.answer, 'en')), '']),
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600' } });
}
