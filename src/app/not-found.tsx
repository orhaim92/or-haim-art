import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';

export const metadata: Metadata = { title: '404', robots: { index: false } };

export default async function NotFound() {
  const he = (await headers()).get('x-lang') !== 'en';
  const lang = he ? 'he' : 'en';
  return (
    <main className="site grid place-content-center gap-6 p-6 text-center" style={{ minHeight: '70vh' }}>
      <h1 className="serif text-[clamp(36px,6vw,72px)]">{he ? 'העמוד לא נמצא' : 'Page not found'}</h1>
      <p className="text-mute">{he ? 'ייתכן שהכתובת השתנתה או שהציור ירד מהאתר.' : 'The address may have changed, or the painting is no longer on the site.'}</p>
      <p><Link className="btn" href={`/${lang}/gallery`}>{he ? 'לכל הציורים' : 'See all paintings'}</Link></p>
    </main>
  );
}
