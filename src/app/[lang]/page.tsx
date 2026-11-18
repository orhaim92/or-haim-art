import Image from 'next/image';
import Link from 'next/link';
import { pick, type Lang } from '@/core/content/types';
import { HeroRotator } from '@/site/components/client';
import { ArtCard, Stars } from '@/site/components/server';
import { getArtworks, getCategories, getHero, getLifestyle, getReviews, getSettings } from '@/site/content';
import { t } from '@/site/dict';

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang).home;
  const [settings, artworks, categories, hero, homes, reviews] = await Promise.all([getSettings(), getArtworks(), getCategories(), getHero(), getLifestyle(), getReviews()]);
  const featured = artworks.filter((a) => a.featured).slice(0, 4);
  const sec = 'py-[clamp(56px,7vw,112px)]';

  return (
    <>
      {/* One large image carries the opening, the way a gallery hangs its best wall first. */}
      <section className="relative isolate flex min-h-[540px] items-end overflow-hidden bg-ink text-white" style={{ height: 'min(82vh, 860px)' }}>
        <HeroRotator slides={hero} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />
        <div className="wrap relative w-full pb-[clamp(32px,5vw,72px)]">
          <span className="eyebrow !text-[#e9c77b]">{pick(settings.heroSubtitle, lang)}</span>
          <h1 className="serif text-[clamp(56px,10vw,150px)] font-bold leading-[0.9] tracking-[-0.03em]">{pick(settings.siteName, lang)}</h1>
          <p className="mt-5 max-w-[30em] text-[clamp(18px,1.6vw,23px)] text-white/90">{pick(settings.lead, lang)}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="btn btn-white" href={`/${lang}/gallery`}>{d.toGallery}</Link>
            <Link className="btn btn-ghost" href={`/${lang}/commission`}>{d.toCommission}</Link>
          </div>
        </div>
      </section>

      <section className={sec}>
        <div className="wrap">
          <div className="mb-[clamp(28px,3.6vw,52px)] flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="eyebrow">{d.featuredEyebrow}</span>
              <h2 className="serif text-[clamp(36px,5vw,68px)]">{d.featuredTitle}</h2>
            </div>
            <Link href={`/${lang}/gallery`} className="border-b-2 border-gold pb-0.5 font-bold">{d.all(artworks.length)}</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-[clamp(16px,2.2vw,36px)] gap-y-10 lg:grid-cols-4">
            {featured.map((a) => <ArtCard key={a.id} a={a} lang={lang} categories={categories} />)}
          </div>
        </div>
      </section>

      <section className="bg-green py-[clamp(56px,7vw,112px)] text-[#f3efe4]">
        <div className="wrap grid items-center gap-[clamp(24px,5vw,80px)] lg:grid-cols-[1fr_.8fr]">
          <div>
            <span className="eyebrow">{d.commissionEyebrow}</span>
            <h2 className="serif text-[clamp(36px,5vw,68px)] text-white">{pick(settings.commissionTitle, lang)}</h2>
            <p className="my-6 max-w-[28em] text-xl text-[#c9d2c8]">{pick(settings.commissionText, lang)}</p>
            <Link className="btn btn-gold" href={`/${lang}/commission`}>{d.commissionCta}</Link>
          </div>
          {settings.commissionMedia && (
            <div className="relative aspect-[4/5] max-h-[560px] w-full">
              {settings.commissionMedia.type === 'video' ? (
                <video src={settings.commissionMedia.url} autoPlay muted loop playsInline className="h-full w-full object-cover" />
              ) : (
                <Image src={settings.commissionMedia.url} alt="" fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
              )}
            </div>
          )}
        </div>
      </section>

      {homes.length > 0 && (
        <section className={sec}>
          <div className="wrap">
            <div className="mb-[clamp(28px,3.6vw,52px)] flex flex-wrap items-end justify-between gap-6">
              <div>
                <span className="eyebrow">{d.homesEyebrow}</span>
                <h2 className="serif text-[clamp(36px,5vw,68px)]">{d.homesTitle}</h2>
              </div>
              <p className="max-w-[30em] text-mute">{d.homesText}</p>
            </div>
            <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3.5">
              {homes.map((h) => (
                <figure key={h.id} className="m-0 flex-none snap-start">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={h.image.url} alt={pick(h.caption, lang)} loading="lazy" className="h-[clamp(300px,36vw,480px)] w-auto" />
                  {pick(h.caption, lang) && <figcaption className="mt-2 text-[15px] text-mute">{pick(h.caption, lang)}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="pb-[clamp(56px,7vw,112px)]">
          <div className="wrap">
            <span className="eyebrow">{d.reviewsEyebrow}</span>
            <h2 className="serif mb-[clamp(28px,3.6vw,52px)] text-[clamp(36px,5vw,68px)]">{d.reviewsTitle}</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {reviews.map((r) => (
                <blockquote key={r.id} className="m-0 grid gap-4 border border-line bg-card p-8">
                  <Stars n={r.rating} />
                  <p className="serif text-[26px] leading-[1.35]">{pick(r.text, lang)}</p>
                  <footer className="flex items-center gap-3 font-bold text-gold">
                    {r.photo && <span className="relative h-12 w-12 overflow-hidden rounded-full bg-mat"><Image src={r.photo.url} alt="" fill sizes="48px" className="object-cover" /></span>}
                    {r.name}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pb-2">
        <div className="wrap grid items-center gap-[clamp(24px,5vw,80px)] lg:grid-cols-[.8fr_1fr]">
          {settings.storyMain && (
            <div className="relative aspect-[4/5] w-full max-w-[460px]"><Image src={settings.storyMain.url} alt={pick(settings.siteName, lang)} fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" /></div>
          )}
          <div>
            <span className="eyebrow">{d.aboutEyebrow}</span>
            <h2 className="serif text-[clamp(36px,5vw,68px)]">{d.aboutTitle}</h2>
            <p className="mt-5 max-w-[32em] whitespace-pre-line text-xl text-mute">{pick(settings.aboutTeaser, lang)}</p>
            <p className="mt-6"><Link href={`/${lang}/about`} className="border-b-2 border-gold pb-0.5 font-bold">{d.aboutMore}</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
