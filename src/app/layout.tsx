import type { Metadata } from 'next';
import { Assistant, Frank_Ruhl_Libre } from 'next/font/google';
import { headers } from 'next/headers';
import './globals.css';

const frank = Frank_Ruhl_Libre({ subsets: ['hebrew', 'latin'], weight: ['400', '500', '700'], variable: '--font-frank', display: 'swap' });
const assistant = Assistant({ subsets: ['hebrew', 'latin'], variable: '--font-assistant', display: 'swap' });

export const metadata: Metadata = {
  title: 'אור חיים סבג · ציורי אקריליק מקוריים',
  description: 'ציורי אקריליק מקוריים של אור חיים סבג. גלריה, רכישה אונליין וציור בהזמנה אישית.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = (await headers()).get('x-lang') === 'en' ? 'en' : 'he';
  return (
    <html lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'} className={`${frank.variable} ${assistant.variable}`}>
      <body>{children}</body>
    </html>
  );
}
