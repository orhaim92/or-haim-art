import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { pick, type Lang } from '@/core/content/types';
import { Splash } from '@/site/components/server';
import { getSettings } from '@/site/content';
import { pageMeta } from '@/site/seo';
import { t } from '@/site/dict';


export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMeta((await params).lang as Lang, '/about', 'about');
}

export default async function About({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang);
  const s = await getSettings();
  const studio = [s.storyImage2, s.storyImage3].filter((m): m is NonNullable<typeof m> => !!m);

  return (
    <div className="oh-deco">
      <Splash v="d" at="top" />
      <div className="wrap pb-[clamp(24px,3vw,44px)] pt-[clamp(36px,5vw,72px)]">
        <span className="eyebrow">{d.about.eyebrow}</span>
        <h1 className="serif max-w-[12em] text-[clamp(48px,7.4vw,112px)] font-bold">{d.about.title}</h1>
      </div>
      <div className="wrap grid items-start gap-[clamp(24px,5vw,80px)] lg:grid-cols-[.8fr_1fr]">
        {s.storyMain && (
          <div className="relative aspect-[4/5] w-full max-w-[520px]"><Image src={s.storyMain.url} alt={pick(s.siteName, lang)} fill priority sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" /></div>
        )}
        <div>
          <p className="max-w-[32em] whitespace-pre-line text-xl leading-[1.75] text-mute">{pick(s.bio, lang)}</p>
          <p className="mt-8"><Link className="btn" href={`/${lang}/gallery`}>{d.home.toGallery}</Link></p>
        </div>
      </div>
      {studio.length > 0 && (
        <div className="wrap grid gap-4 pt-[clamp(40px,6vw,88px)] sm:grid-cols-2">
          {studio.map((m) => (
            <div key={m.url} className="relative aspect-[4/5] w-full"><Image src={m.url} alt="" fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" /></div>
          ))}
        </div>
      )}
      <Splash v="a" at="bottom" />
    </div>
  );
}
