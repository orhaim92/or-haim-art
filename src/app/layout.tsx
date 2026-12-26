import type { Metadata } from 'next';
import { Assistant, Frank_Ruhl_Libre, Heebo } from 'next/font/google';
import { headers } from 'next/headers';
import { A11Y_BOOT } from '@/site/a11y';
import { SITE_URL } from '@/site/seo';
import './globals.css';

const frank = Frank_Ruhl_Libre({ subsets: ['hebrew', 'latin'], weight: ['400', '500', '700'], variable: '--font-frank', display: 'swap' });
const assistant = Assistant({ subsets: ['hebrew', 'latin'], variable: '--font-assistant', display: 'swap' });
// The public shop is set in Heebo alone; the two faces above stay for the admin.
const heebo = Heebo({ subsets: ['hebrew', 'latin'], variable: '--font-heebo', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'אור חיים סבג · ציורי אקריליק מקוריים',
  description: 'ציורי אקריליק מקוריים של אור חיים סבג. גלריה, רכישה אונליין וציור בהזמנה אישית.',
  applicationName: 'אור חיים סבג',
  authors: [{ name: 'אור חיים סבג' }],
  formatDetection: { telephone: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = (await headers()).get('x-lang') === 'en' ? 'en' : 'he';
  return (
    // The accessibility choices add attributes to <html> before React starts, hence the suppression.
    <html suppressHydrationWarning lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'} className={`${frank.variable} ${assistant.variable} ${heebo.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: A11Y_BOOT }} />
        {children}
      </body>
    </html>
  );
}
