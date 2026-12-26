import type { Metadata } from 'next';
import { pick, type Lang, type Localized } from '@/core/content/types';

/**
 * Search-engine wording and helpers for this shop. Every public page builds its metadata here,
 * so titles, language links and share cards stay consistent.
 * Set NEXT_PUBLIC_SITE_URL in Vercel when the site moves to its own domain.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://or-haim-art.vercel.app').replace(/\/$/, '');
export const abs = (path: string) => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** The share card (1200x630) used where a page has no picture of its own. */
export const OG_IMAGE = '/brand/og.jpg';

export type PageKey = 'home' | 'gallery' | 'commission' | 'about' | 'faq' | 'accessibility';

/** Titles and descriptions per page. Written around what people actually search for. */
const copy: Record<Lang, Record<PageKey, { title: string; description: string }>> = {
  he: {
    home: {
      title: 'ציורים מקוריים למכירה · ציורי אקריליק על קנבס | אור חיים סבג',
      description: 'ציורי אקריליק מקוריים על קנבס, מכל ציור יש אחד בלבד: בעלי חיים, נופים, דיוקנאות ואבסטרקט. רכישה אונליין, משלוח עד הבית בכל הארץ וציור בהזמנה אישית.',
    },
    gallery: {
      title: 'גלריית ציורים מקוריים למכירה לסלון ולבית | אור חיים סבג',
      description: 'כל הציורים שזמינים לרכישה: ציורי אקריליק מקוריים על קנבס לסלון, לחדר השינה ולמשרד. מחירים, מידות ותמונות של כל ציור על הקיר.',
    },
    commission: {
      title: 'ציור בהזמנה אישית על קנבס: דיוקן, חיית מחמד או נוף | אור חיים סבג',
      description: 'ציור אקריליק שנעשה במיוחד בשבילכם: דיוקן, חיית מחמד, נוף או כל רעיון. שיחת אפיון, סקיצה לאישור, עדכונים בדרך ותעודת מקוריות. בין שבועיים לשמונה שבועות.',
    },
    about: {
      title: 'הסיפור שלי | אור חיים סבג, צייר אקריליק',
      description: 'היי, אני אור חיים סבג, צייר אקריליק. הכירו את הסטודיו, את הדרך שבה אני עובד ואת הסיפור שמאחורי הציורים.',
    },
    faq: {
      title: 'שאלות נפוצות על קניית ציור | אור חיים סבג',
      description: 'כל מה שכדאי לדעת לפני שקונים ציור: משלוח ואיסוף, תשלום, מסגור, תעודת מקוריות וציור בהזמנה אישית.',
    },
    accessibility: { title: 'הצהרת נגישות | אור חיים סבג', description: 'התאמות הנגישות באתר, מה עוד לא נגיש ואיך פונים אליי בנושא.' },
  },
  en: {
    home: {
      title: 'Original acrylic paintings for sale, on canvas | Or Haim Sabag',
      description: 'Original acrylic paintings on canvas, one of each: animals, landscapes, portraits and abstract art. Buy online, delivery anywhere in Israel, and custom commissions.',
    },
    gallery: {
      title: 'Original paintings for sale: canvas wall art for your home | Or Haim Sabag',
      description: 'Every painting available to buy: original acrylic paintings on canvas for the living room, bedroom and office. Prices, sizes and photos of each painting on a wall.',
    },
    commission: {
      title: 'Custom painting commissions: portraits, pets, landscapes | Or Haim Sabag',
      description: 'An acrylic painting made just for you: a portrait, a pet, a landscape or any idea. A first conversation, a sketch for approval, updates along the way and a certificate of authenticity.',
    },
    about: {
      title: 'My story | Or Haim Sabag, acrylic painter',
      description: 'Hi, I am Or Haim Sabag, an acrylic painter. Meet the studio, the way I work and the story behind the paintings.',
    },
    faq: {
      title: 'Questions about buying a painting | Or Haim Sabag',
      description: 'Everything to know before buying a painting: delivery and pickup, payment, framing, the certificate of authenticity and custom commissions.',
    },
    accessibility: { title: 'Accessibility statement | Or Haim Sabag', description: 'The accessibility of this site, what is not accessible yet, and how to contact me about it.' },
  },
};

/** Wording for each category's own page. A category added later in the admin gets a plain version of the same. */
const CATEGORY: Record<string, Record<Lang, { heading: string; text: string }>> = {
  animals: {
    he: { heading: 'ציורי חיות', text: 'ציורי חיות מקוריים באקריליק על קנבס: חיות בר, סוסים וציפורים, בצבעים חזקים ובנגיעות זהב. מכל ציור יש אחד בלבד.' },
    en: { heading: 'Animal paintings', text: 'Original animal paintings in acrylic on canvas: wild animals, horses and birds, in strong color with touches of gold. There is only one of each.' },
  },
  portrait: {
    he: { heading: 'ציורי דיוקן', text: 'ציורי דיוקן מקוריים באקריליק על קנבס. אפשר גם להזמין דיוקן אישי לפי תמונה.' },
    en: { heading: 'Portrait paintings', text: 'Original portrait paintings in acrylic on canvas. You can also commission a portrait from a photo.' },
  },
  landscapes: {
    he: { heading: 'ציורי נוף ועצים', text: 'ציורי נוף ועצים מקוריים באקריליק על קנבס: עונות השנה, מים ועצים צבעוניים. מכל ציור יש אחד בלבד.' },
    en: { heading: 'Landscape and tree paintings', text: 'Original landscape and tree paintings in acrylic on canvas: the seasons, water and colorful trees. There is only one of each.' },
  },
  abstract: {
    he: { heading: 'ציורי אבסטרקט', text: 'ציורי אבסטרקט מקוריים באקריליק על קנבס, לסלון ולמשרד. מכל ציור יש אחד בלבד.' },
    en: { heading: 'Abstract paintings', text: 'Original abstract paintings in acrylic on canvas, for the living room and the office. There is only one of each.' },
  },
  flowers: {
    he: { heading: 'ציורי פרחים', text: 'ציורי פרחים מקוריים באקריליק על קנבס. מכל ציור יש אחד בלבד.' },
    en: { heading: 'Flower paintings', text: 'Original flower paintings in acrylic on canvas. There is only one of each.' },
  },
};

export function categoryCopy(c: { slug: string; name: Localized }, lang: Lang): { heading: string; text: string; title: string; description: string } {
  const name = pick(c.name, lang);
  const own = CATEGORY[c.slug]?.[lang] ?? (lang === 'he'
    ? { heading: `ציורים: ${name}`, text: 'ציורי אקריליק מקוריים על קנבס. מכל ציור יש אחד בלבד.' }
    : { heading: `Paintings: ${name}`, text: 'Original acrylic paintings on canvas. There is only one of each.' });
  return {
    ...own,
    title: lang === 'he' ? `${own.heading} מקוריים למכירה | אור חיים סבג` : `Original ${own.heading.toLowerCase()} for sale | Or Haim Sabag`,
    description: `${own.text} ${lang === 'he' ? 'מחירים, מידות ומשלוח לכל הארץ.' : 'Prices, sizes and delivery anywhere in Israel.'}`,
  };
}

const LOCALE: Record<Lang, string> = { he: 'he_IL', en: 'en_US' };

/**
 * Full metadata for one public page: title, description, canonical address, the same page in the
 * other language, and the share card. `path` is the part after the language, e.g. '/gallery'.
 */
export function pageMeta(
  lang: Lang,
  path: string,
  page: PageKey | { title: string; description: string },
  image?: { url: string; width?: number; height?: number; alt?: string },
): Metadata {
  const { title, description } = typeof page === 'string' ? copy[lang][page] : page;
  const img = image ?? { url: OG_IMAGE, width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    // Lets search engines show a large preview of the paintings.
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
    alternates: {
      canonical: `/${lang}${path}`,
      languages: { he: `/he${path}`, en: `/en${path}`, 'x-default': `/he${path}` },
    },
    openGraph: {
      type: 'website',
      siteName: lang === 'he' ? 'אור חיים סבג' : 'Or Haim Sabag',
      locale: LOCALE[lang],
      alternateLocale: LOCALE[lang === 'he' ? 'en' : 'he'],
      url: `/${lang}${path}`,
      title,
      description,
      images: [img],
    },
    twitter: { card: 'summary_large_image', title, description, images: [img.url] },
  };
}

/** Structured data for search engines, rendered as a JSON-LD script. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}
