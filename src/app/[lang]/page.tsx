import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { pick, type Lang } from '@/core/content/types';
import { Carousel, ReviewForm } from '@/site/components/client';
import { HeroFilm } from '@/site/components/HeroFilm';
import { ArtCard, Splash, Stars } from '@/site/components/server';
import { getArtworks, getCategories, getHomeArtworks, getLifestyle, getReviews, getSettings } from '@/site/content';
import { t, waLink } from '@/site/dict';
import { abs, jsonLd, pageMeta } from '@/site/seo';

/** Sender-name colours, the way a group chat tells people apart. */
const CHAT_NAME_COLORS = ['#0f4c6b', '#7f2a08', '#28520c', '#7a1583', '#663d04'];

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMeta((await params).lang as Lang, '', 'home');
}

/**
 * The home page of a dark gallery. One authored moment: the opening film, played by scroll,
 * ends on "Tree of Life". Everything after it is calm: the works, the homes they hang in,
 * commissions, and the painter. Every picture and sentence below the film comes from the admin.
 */
export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang);
  const h = d.home;
  const [settings, artworks, categories, homes, reviews] = await Promise.all([getSettings(), getArtworks(), getCategories(), getLifestyle(), getReviews()]);
  const featured = await getHomeArtworks(artworks);
  const tree = artworks.find((a) => a.slug === 'tree');
  const name = pick(settings.siteName, lang);

  return (
    <>
      {/* Who painted all this, and the site itself, for search engines. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@graph': [
            { '@type': 'WebSite', '@id': abs('/#website'), url: abs('/'), name, alternateName: pick(settings.siteName, lang === 'he' ? 'en' : 'he'), inLanguage: ['he-IL', 'en'] }, // the domain root: Google takes the site's name from there
            {
              '@type': 'Person',
              '@id': abs('/#artist'),
              name,
              jobTitle: lang === 'he' ? 'צייר אקריליק' : 'Acrylic painter',
              description: pick(settings.aboutTeaser, lang),
              knowsAbout: lang === 'he' ? ['ציור אקריליק', 'ציור על קנבס', 'ציור בהזמנה אישית', 'פופ־ארט'] : ['Acrylic painting', 'Painting on canvas', 'Commissioned paintings', 'Pop art'],
              url: abs(`/${lang}/about`),
              image: settings.storyMain ? abs(settings.storyMain.url) : undefined,
              sameAs: [settings.instagram, settings.facebook].filter(Boolean),
            },
          ],
        })}
      />
      {/* 1. The opening film: a brush, a canvas that turns its back, paint flying, the painting,
          then the room it hangs in. A few short lines come and go on the way; the headline and
          the buttons wait at the end. */}
      <HeroFilm poster="/hero/d/000.webp">
        <div className="oh-film__intro">
          <h1 className="oh-film__name">{name} <span className="oh-film__what">{h.what}</span></h1>
          <p className="oh-film__sub">{pick(settings.heroSubtitle, lang)}</p>
        </div>
        {/* Each line shows between --a and --b of the scroll (see FILM_END / ROOM_START in HeroFilm). */}
        <p className="oh-film__say oh-film__say--corner" style={{ '--a': 0.1, '--b': 0.27 } as React.CSSProperties}>{h.film[0]}</p>
        <p className="oh-film__say oh-film__say--side" style={{ '--a': 0.39, '--b': 0.5 } as React.CSSProperties}>{h.film[1]}</p>
        <p className="oh-film__say oh-film__say--side oh-film__say--light" style={{ '--a': 0.62, '--b': 0.82 } as React.CSSProperties}>{h.film[2]}</p>
        <div className="oh-film__scrim" aria-hidden="true" />
        <div className="oh-film__outro">
          <p className="oh-film__lead">{pick(settings.lead, lang)}</p>
          <div className="flex flex-wrap gap-3">
            <Link className="btn" href={`/${lang}/gallery`}>{h.toGallery}</Link>
            <Link className="btn btn-line" href={`/${lang}/commission`}>{h.toCommission}</Link>
          </div>
          {tree && (
            <p className="oh-film__label">
              <Link href={`/${lang}/art/${tree.slug}`}>{[pick(tree.title, lang), tree.dimensions && `${tree.dimensions} ${d.art.cm}`].filter(Boolean).join(' · ')}</Link>
            </p>
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="oh-film__logo" src="/brand/logo-light.webp" alt="" width={456} height={480} />
      </HeroFilm>

      {/* 2. Selected works. */}
      {featured.length > 0 && (
        <section className="oh-sec oh-deco">
          <Splash v="b" at="above" />
          <div className="wrap">
          <div className="oh-sec__head">
            <h2 className="serif">{h.featuredTitle}</h2>
            <Link href={`/${lang}/gallery`} className="oh-link">{h.all}</Link>
          </div>
          <div className="oh-works">
            {featured.map((a) => <ArtCard key={a.id} a={a} lang={lang} categories={categories} />)}
          </div>
          </div>
        </section>
      )}

      {/* 3. On real walls, and what the people living with them say. */}
      <section className="oh-sec oh-sec--after oh-deco">
          <Splash v="c" at="bottom" />
          <div className="wrap">
          {homes.length > 0 && (
            <>
              <div className="oh-sec__head oh-sec__head--center">
                <h2 className="serif">{h.homesTitle}</h2>
                <p>{h.homesText}</p>
              </div>
              {/* One home at a time, each photo whole. */}
              <Carousel lang={lang} label={h.homesTitle} className="oh-carousel--homes">
                {homes.map((x) => (
                  <figure key={x.id} className="oh-home">
                    <Image src={x.image.url} alt={pick(x.caption, lang) || h.homePhoto} fill sizes="(max-width: 640px) 90vw, 560px" className="object-contain" />
                    {pick(x.caption, lang) && <figcaption>{pick(x.caption, lang)}</figcaption>}
                  </figure>
                ))}
              </Carousel>
            </>
          )}
          {/* The customers' messages, and under them a place to add one. */}
          <div className="oh-talk">
          {reviews.length > 0 && (
            /* Each review on its own, like a message a customer sent. */
            <div className="oh-bubbles">
              <h3 className="serif oh-bubbles__title">{h.reviewsTitle}</h3>
              {/* One review at a time, so more reviews never make the page longer. */}
              <Carousel lang={lang} label={h.reviewsTitle}>
                {reviews.map((r, i) => (
                  <blockquote key={r.id} className="oh-msg" style={{ '--who': CHAT_NAME_COLORS[i % CHAT_NAME_COLORS.length] } as React.CSSProperties}>
                    <cite className="oh-msg__name">{r.name}</cite>
                    <div className="oh-msg__body">
                      {r.photo && (
                        <span className="oh-msg__photo">
                          <Image src={r.photo.url} alt="" fill sizes="96px" className="object-cover" />
                        </span>
                      )}
                      <p>{pick(r.text, lang)}</p>
                    </div>
                    <span className="oh-msg__meta"><Stars n={r.rating} label={d.review.star(r.rating)} /></span>
                  </blockquote>
                ))}
              </Carousel>
            </div>
          )}
          {/* Anyone who bought a painting can leave a review; it goes live after approval. */}
          <div className="oh-review-box">
            <h3 className="serif">{d.review.title}</h3>
            <p>{d.review.text}</p>
            <ReviewForm lang={lang} />
          </div>
          </div>
          </div>
        </section>

      {/* 4. A painting made for you. */}
      <section className="oh-sec oh-made oh-deco">
        <Splash v="a" at="top" />
        <div className="oh-split wrap">
          {settings.commissionMedia && (
            <div className="oh-split__media">
              {settings.commissionMedia.type === 'video' ? (
                <video src={settings.commissionMedia.url} controls muted loop playsInline className="h-full w-full object-cover" />
              ) : (
                <Image src={settings.commissionMedia.url} alt="" fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
              )}
            </div>
          )}
          <div>
            <span className="eyebrow">{h.commissionEyebrow}</span>
            <h2 className="serif">{pick(settings.commissionTitle, lang)}</h2>
            <p className="oh-split__text">{pick(settings.commissionText, lang)}</p>
            <Link className="btn" href={`/${lang}/commission`}>{h.commissionCta}</Link>
          </div>
        </div>
      </section>

      {/* 5. The painter. */}
      <section className="oh-sec oh-sec--last oh-deco">
        <Splash v="d" at="bottom" />
        <div className="oh-split oh-split--flip wrap">
          {settings.storyMain && (
            <div className="oh-split__media">
              <Image src={settings.storyMain.url} alt={name} fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
            </div>
          )}
          <div>
            <h2 className="serif">{h.aboutTitle}</h2>
            <p className="oh-split__text">{pick(settings.aboutTeaser, lang)}</p>
            <div className="oh-actions">
              <Link className="btn" href={`/${lang}/gallery`}>{h.toGallery}</Link>
              <Link className="oh-link" href={`/${lang}/about`}>{h.aboutMore}</Link>
              <a className="oh-link" target="_blank" rel="noopener" href={waLink(settings.whatsapp, d.wa.hello)}>{h.write}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
