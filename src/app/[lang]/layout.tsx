import { Analytics } from '@vercel/analytics/next';
import { notFound } from 'next/navigation';
import { siWhatsapp } from 'simple-icons';
import { pick, type Lang } from '@/core/content/types';
import { CartDrawer, CartProvider } from '@/site/components/Cart';
import { SiteFooter, SiteHeader } from '@/site/components/server';
import { cost, getArtworks, getSettings, getUsedCategories, mainImage } from '@/site/content';
import { t, waLink } from '@/site/dict';

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

// Only /he and /en exist. Anything else (a stray /favicon.ico) is a 404 before a page runs.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ lang: 'he' }, { lang: 'en' }];
}

export default async function SiteLayout({ children, params }: Props) {
  const { lang: raw } = await params;
  if (raw !== 'he' && raw !== 'en') notFound();
  const lang = raw as Lang;
  const [settings, artworks, categories] = await Promise.all([getSettings(), getArtworks(), getUsedCategories()]);
  const d = t(lang);
  const catalog = artworks
    .filter((a) => a.originalAvailable)
    .map((a) => ({ id: a.id, title: pick(a.title, lang), dimensions: `${a.dimensions} ${d.art.cm}`, price: cost(a), image: mainImage(a)?.type === 'image' ? mainImage(a)?.url : undefined }));

  return (
    <CartProvider catalog={catalog}>
      <div className="site" lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'}>
      <a href="#main" className="oh-skip">{d.nav.skip}</a>
      <SiteHeader lang={lang} settings={settings} />
      <main id="main" tabIndex={-1}>{children}</main>
      <SiteFooter lang={lang} settings={settings} categories={categories} />
      <CartDrawer lang={lang} />
      {/* WhatsApp: the painter's photo with a small WhatsApp badge; the words appear on hover. */}
      <aside aria-label={d.footer.contact}>
      <a href={waLink(settings.whatsapp, d.wa.hello)} target="_blank" rel="noopener" aria-label={d.wa.float} className="oh-wa">
        <span className="oh-wa__photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/wa-avatar.webp" alt="" width={150} height={150} />
        </span>
        <span className="oh-wa__badge" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d={siWhatsapp.path} /></svg>
        </span>
        <span className="oh-wa__label" aria-hidden="true">{d.wa.float}</span>
      </a>
      </aside>
      </div>
      {/* Visitor counts (Vercel Web Analytics, no cookies). Here and not in the root layout, so the admin is not counted. */}
      <Analytics />
    </CartProvider>
  );
}
