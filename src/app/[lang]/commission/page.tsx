import type { Metadata } from 'next';
import Image from 'next/image';
import { pick, type Lang } from '@/core/content/types';
import { Splash } from '@/site/components/server';
import { getSettings } from '@/site/content';
import { abs, jsonLd, pageMeta } from '@/site/seo';
import { t, waLink } from '@/site/dict';


export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMeta((await params).lang as Lang, '/commission', 'commission');
}

export default async function Commission({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang).commission;
  const settings = await getSettings();
  const media = settings.commissionMedia;

  return (
    <div className="oh-deco">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: lang === 'he' ? 'ציור בהזמנה אישית' : 'Custom painting commission',
          serviceType: lang === 'he' ? 'ציור אקריליק על קנבס בהזמנה אישית' : 'Commissioned acrylic painting on canvas',
          description: `${d.lead} ${d.timeTitle} ${d.timeText}`,
          url: abs(`/${lang}/commission`),
          areaServed: { '@type': 'Country', name: 'Israel' },
          provider: { '@type': 'Person', '@id': abs('/#artist'), name: pick(settings.siteName, lang) },
        })}
      />
      <Splash v="b" at="top" />
      <div className="wrap pb-[clamp(28px,4vw,56px)] pt-[clamp(36px,5vw,72px)]">
        <span className="eyebrow">{d.eyebrow}</span>
        <h1 className="serif max-w-[12em] text-[clamp(48px,7.4vw,112px)] font-bold">{pick(settings.commissionPageTitle, lang)}</h1>
        <p className="mt-5 max-w-[34em] text-[21px] text-mute">{d.lead}</p>
      </div>

      {/* A real sequence: each step happens only after the one before it. */}
      <div className="wrap">
        <ol className="grid border-t-[1.5px] border-ink sm:grid-cols-2 lg:grid-cols-4">
          {d.steps.map(([title, text], i) => (
            <li key={title} className="border-line py-6 pe-6 max-lg:border-b lg:border-s lg:ps-6 lg:first:border-s-0 lg:first:ps-0">
              <b className="serif block text-[54px] font-normal leading-none text-gold">{i + 1}</b>
              <h2 className="serif mb-1.5 mt-2.5 text-2xl">{title}</h2>
              <p className="text-[17px] text-mute">{text}</p>
            </li>
          ))}
        </ol>
      </div>

      <section className="pt-[clamp(56px,7vw,112px)]">
        <div className="wrap grid items-center gap-[clamp(24px,5vw,80px)] lg:grid-cols-[.8fr_1fr]">
          {media && (
            <div className="relative aspect-[4/5] w-full max-w-[480px]">
              {media.type === 'video' ? (
                <video src={media.url} controls muted playsInline className="h-full w-full object-cover" />
              ) : (
                <Image src={media.url} alt="" fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
              )}
            </div>
          )}
          <div>
            <span className="eyebrow">{d.timeEyebrow}</span>
            <h2 className="serif text-[clamp(36px,5vw,68px)]">{d.timeTitle}</h2>
            <p className="mb-8 mt-5 max-w-[32em] text-xl text-mute">{d.timeText}</p>
            <a className="btn" target="_blank" rel="noopener" href={waLink(settings.whatsapp, d.waText)}>{d.cta}</a>
          </div>
        </div>
      </section>
      <Splash v="c" at="bottom" />
    </div>
  );
}
