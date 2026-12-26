import type { Metadata } from 'next';
import { pick, type Lang } from '@/core/content/types';
import { Splash } from '@/site/components/server';
import { getFaq, getSettings } from '@/site/content';
import { jsonLd, pageMeta } from '@/site/seo';
import { t, waLink } from '@/site/dict';


export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMeta((await params).lang as Lang, '/faq', 'faq');
}

export default async function FaqPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang).faq;
  const [faq, settings] = await Promise.all([getFaq(), getSettings()]);

  return (
    <div className="oh-deco">
      {/* Lets Google show the questions and answers right in the search results. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faq.map((f) => ({ '@type': 'Question', name: pick(f.question, lang), acceptedAnswer: { '@type': 'Answer', text: pick(f.answer, lang) } })),
        })}
      />
      <Splash v="d" at="top" />
      <div className="wrap pb-[clamp(24px,3vw,44px)] pt-[clamp(36px,5vw,72px)]">
        <span className="eyebrow">{d.eyebrow}</span>
        <h1 className="serif text-[clamp(48px,7.4vw,112px)] font-bold">{d.title}</h1>
      </div>
      <div className="wrap">
        <div className="max-w-[900px] border-t-[1.5px] border-ink">
          {faq.map((f, i) => (
            <details key={f.id} open={i === 0} className="group border-b border-line">
              <summary className="serif flex min-h-[76px] cursor-pointer list-none items-center justify-between gap-4 text-[25px] [&::-webkit-details-marker]:hidden">
                {pick(f.question, lang)}
                <span aria-hidden="true" className="flex-none font-sans text-[30px] text-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-[40em] whitespace-pre-line pb-6 text-mute">{pick(f.answer, lang)}</p>
            </details>
          ))}
        </div>
        <p className="mt-9"><a className="btn btn-line" target="_blank" rel="noopener" href={waLink(settings.whatsapp, d.waText)}>{d.more}</a></p>
      </div>
      <Splash v="a" at="low" />
    </div>
  );
}
