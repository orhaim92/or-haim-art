import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pick, type Lang } from '@/core/content/types';
import { CartDrawer, CartProvider } from '@/site/components/Cart';
import { SiteFooter, SiteHeader } from '@/site/components/server';
import { cost, getArtworks, getSettings, mainImage } from '@/site/content';
import { t, waLink } from '@/site/dict';

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

// Only /he and /en exist. Anything else (a stray /favicon.ico) is a 404 before a page runs.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ lang: 'he' }, { lang: 'en' }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== 'en') return {};
  return { title: 'Or Haim Sabag · Original acrylic paintings', description: 'Original acrylic paintings by Or Haim Sabag. Gallery, online orders and custom commissions.' };
}

export default async function SiteLayout({ children, params }: Props) {
  const { lang: raw } = await params;
  if (raw !== 'he' && raw !== 'en') notFound();
  const lang = raw as Lang;
  const [settings, artworks] = await Promise.all([getSettings(), getArtworks()]);
  const d = t(lang);
  const catalog = artworks
    .filter((a) => a.originalAvailable)
    .map((a) => ({ id: a.id, title: pick(a.title, lang), dimensions: `${a.dimensions} ${d.art.cm}`, price: cost(a), image: mainImage(a)?.type === 'image' ? mainImage(a)?.url : undefined }));

  return (
    <CartProvider catalog={catalog}>
      <SiteHeader lang={lang} settings={settings} />
      <main>{children}</main>
      <SiteFooter lang={lang} settings={settings} />
      <CartDrawer lang={lang} />
      <a
        href={waLink(settings.whatsapp, d.wa.hello)}
        target="_blank"
        rel="noopener"
        className="fixed bottom-4 start-4 z-20 inline-flex min-h-[54px] items-center rounded-full bg-[#1fa855] px-5 font-bold text-white shadow-[0_14px_30px_-12px_rgba(0,0,0,.5)]"
      >
        {d.wa.float}
      </a>
    </CartProvider>
  );
}
