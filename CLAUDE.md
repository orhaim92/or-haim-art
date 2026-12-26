# Or Haim Sabag Art — production site, and the base kit for Studio 72 sites

This is the real, production version of Or's painting shop. It replaces
https://or-haim-art-gallery.lovable.app (built in Lovable on Supabase). It is also the first
project of his web studio ("Studio 72"), so the infrastructure here is built to be reused for
the next client sites. Nothing needs migrating from the old site: there were no real orders.

## Stack (decided 2026-11-17, same as his other projects)

Next.js (App Router) + TypeScript + Tailwind, deployed on Vercel. Postgres (Neon) with Drizzle,
next-auth for the admin login, Vercel Blob for images and videos. Reference projects on this
machine: `C:\Projects\upwise` (closest: Drizzle, next-auth, shadcn) and `C:\Projects\portfolio`.
GitHub user: `orhaim92`.

Decisions Or made on 2026-11-17:

- **Repo:** a new private GitHub repo named `or-haim-art` (the old `or-haim-sabag-art` attempt
  stays untouched).
- **Payment:** stays on WhatsApp for now. The order is saved in the system and sent to Or on
  WhatsApp; payment is closed in the chat. Build orders so a payment provider can be added later.
- **Secrets:** Or creates the Neon database and the Vercel Blob store himself and puts the
  values in `.env.local` (keys listed in `.env.example`). Never ask him to paste secrets in chat.

## How the code is split

- **Core (reusable for every site):** auth, admin shell, media upload, bilingual content,
  catalog, orders, newsletter, settings.
- **Site (this shop only):** theme, page layouts, copy, seed data.

Keep the two apart so the core can become the template for the next site.

## Where things are

- `src/core/` — reusable for every site: `db/` (two tables: `users`, `entries`), `content/`
  (store + field types), `auth/`, `admin/` (generic list and edit screens, server actions).
- `src/site/` — this shop: `collections.ts` (what the admin manages), `seed-data.json`
  (starting content), `content.ts` (typed reads), `dict.ts` (interface wording he/en),
  `actions.ts` (order, newsletter), `components/`.
- `src/app/[lang]/` public pages (`/he`, `/en`), `src/app/admin/` the admin, `src/proxy.ts`
  redirects `/` to `/he` and sets the `x-lang` header the root layout reads.

Public look (2026-11-29, Or approved the direction): a dark gallery. `src/site/site.css` holds the
shop's colours and layout, scoped to `.site` so the admin keeps its own look. The home page opens
with a scroll-played film (`src/site/components/HeroFilm.tsx`): 96 WebP frames in
`public/hero/d/` cut from a Veo 3.1 clip made in Google Flow (floating brush, canvas turns its back,
paint bursts, "Tree of Life" revealed), cross-fading at the end into the sharp still
`public/hero/end.webp`. It then holds on black and plays a second Veo clip (2026-11-30, 95 frames
in `public/hero/r/`, started from `end.webp`): the camera pulls back into a living room, ending on
`public/hero/end-room.webp` (its last frame with the real painting pasted in). Three short lines
(`dict.ts` `home.film`) come and go during the scroll; the headline (`settings.lead`) and buttons
come at the end, in the room. The source clip and the Kling/Flow input frames are in `.claude/video` and
`.claude/kling` (git-ignored). Light logo: `public/brand/logo-light*.webp`. Paint splashes keyed
from the film (`public/brand/splash/`, `Splash` in `components/server.tsx`) fill the dark sections.
Or rejected the earlier white design and its scroll effects: one authored moment, the rest calm.
The admin's "hero images" are no longer shown on the home page.

SEO (2026-11-29): page titles/descriptions and share cards come from `src/site/seo.ts`
(`pageMeta`), each page exports `generateMetadata`; JSON-LD for the artist (home), each painting
as Product + VisualArtwork with price and stock (art page) and FAQPage. `src/app/sitemap.ts`,
`robots.ts`, icons `src/app/icon.png`, `apple-icon.png`, `favicon.ico` (the logo's brush), share
image `public/brand/og.jpg`. The site address is `NEXT_PUBLIC_SITE_URL` (falls back to the
vercel.app address): set it in Vercel when the site gets its own domain. `/` redirects to `/he`
with 308. Visitor reviews: home page form → `submitReview` in `src/site/actions.ts`, saved to
`reviews` switched off until Or turns them on in the admin. Social links use `simple-icons`.

All content is rows in `entries` (`collection` + JSON `data`). A new site declares its own
collections in `src/site/collections.ts`; no migration is needed for new content types.

## Running it

- `npm run dev` → http://localhost:3000. Start it from the Terminal panel, not from Bash.
- **Preview mode:** with no `DATABASE_URL` the site serves `seed-data.json` read-only and the
  admin opens without a login (development only). Saving and uploads are refused with a clear
  message. In production without a database the admin stays locked.
- With a database: `npm run db:push` (creates the tables), then `npm run db:seed` (loads the
  starting content and creates the admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
- Check before finishing: `npx tsc --noEmit`. Leave the dev server running when you finish; Or
  watches the site there. `npx next build` needs it stopped, so ask Or first and restart it after.
- Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before using an
  API you have not used here yet (`proxy.ts` replaces middleware; `params` are Promises).

## Security, accessibility and search (2026-12-27)

- **Admin pages:** every page under `src/app/admin/(panel)/` calls `requireAdmin()` itself. The layout's
  check is not enough: Next.js serves a page without its layout when asked with an `RSC` header, and
  that is how orders were readable without a login until this date. Any new admin page must do the same.
- `src/core/security/limit.ts` limits attempts per visitor (login, order, review, newsletter). It keeps its
  rows in `entries` under the collection `_limits`. Public server actions assume nothing about their input.
- `next.config.ts` sends the security headers. A new outside service (payments, analytics, a second
  Blob store) must be added to the CSP there or the browser blocks it.
- **Accessibility target:** SI 5568, level AA. Menu: `components/A11yMenu.tsx`, choices are attributes on
  `<html>` (`a11y.ts`) styled at the end of `site.css`. Anything that moves asks `useCalm()` / `isCalm()`
  from `components/calm.ts`, not `matchMedia`. The statement is `/[lang]/accessibility`: keep its lists
  and date true when things change.
- **Search:** each category has its own page, `/[lang]/gallery/[category]`, with wording in `seo.ts`
  (`categoryCopy`); `?cat=` redirects there (the museum still uses it). A painting's `subject` says what
  it shows in searchable words; `subjects.ts` is the fallback until the admin field is filled.
  `/llms.txt` sums the shop up for AI assistants.
- To test against a database, use a throwaway one: `.env.local` points at production.

## Not done yet (as of 2026-11-29)

- 2026-11-29: `db:push` and `db:seed` ran against the Neon production database (content and
  Or's admin user are in). Local `.env.local` points at that same production database (the
  Vercel keys are "Sensitive" and cannot be pulled; Or pasted `DATABASE_URL` and the Blob token
  from Neon/Vercel himself). Saving a visitor review was tested end to end. Admin login,
  editing and uploads against the real database are still untested.
- 2026-11-29: all content images and videos moved from `public/art` to Vercel Blob (under
  `art/` in the store); the database and `seed-data.json` point at the Blob URLs and
  `public/art` is deleted. Only design assets stay in the repo (`public/hero`, `public/brand`).
  A backup of the entries from before the move is in `.vercel/backup-entries-*.json`.
- Print sizes for "prints available", drag-and-drop ordering (arrows for now), a 39 MB video of
  the Royal Family painting that must be uploaded through the admin rather than committed.
- Domain (2026-11-30): https://www.orhaimsabag.com, bought through Vercel (DNS on Vercel, renews
  Nov 2027); the bare domain redirects to www. `NEXT_PUBLIC_SITE_URL` and `AUTH_URL` are set to it
  in Production, and `proxy.ts` sends the production vercel.app address there with a 308.
- Deployed 2026-11-18: https://or-haim-art.vercel.app (Vercel project `or-haim-art`, team
  `or-haim-sabags-projects`, repo `orhaim92/or-haim-art`, auto-deploys from `main`).
  Neon database `or-haim-art-db` and public Blob store `or-haim-art-blob` are connected to
  Production and Preview (`DATABASE_URL`, `BLOB_READ_WRITE_TOKEN` set by Vercel).
- The database is filled, so a redeploy will now read real content. The admin on the live site
  still needs the auth keys below before anyone can log in.
- Still missing in Vercel: `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
  `NEXT_PUBLIC_WHATSAPP`. Or enters the secret ones himself.

## Source material

- Working draft (static HTML, design and structure reference, not production):
  `C:\Projects\studio72\art\` — `index.html`, `app.js`, `data.js` (all 15 artworks, prices,
  descriptions, FAQ, reviews), `admin.html`, web-sized images in `img\`.
- Original photos and videos: `C:\Users\Or Haim Sabag\Documents\ציורים`.
- Studio 72 marketing site: `C:\Projects\studio72\index.html`.

## What the admin must do (parity with the old admin, then better)

The old admin has nine areas. All of them are required here:

1. **Artworks:** title and description in Hebrew and English, category, year, dimensions, price,
   discount price, flags (original available, prints available, featured, hidden), manual order.
   Media per artwork: images **and videos** (mp4, webm, mov), one marked as main.
2. **Orders:** customer, items, total, date, status (pending, in progress, completed, cancelled),
   CSV export.
3. **Categories:** Hebrew and English names.
4. **FAQ:** bilingual, manual order.
5. **Newsletter:** subscribers, date, delete, CSV export.
6. **Hero images:** image or video, order, hide, focal point picked by clicking the image.
7. **Reviews:** name, text, star rating, photo, active on/off.
8. **Lifestyle ("in your homes"):** image with caption.
9. **Settings:** WhatsApp, Instagram, Facebook; bilingual hero subtitle, about text, bio; three
   images for the story page; commission section title and text; commission page title and
   hero image or video.

The admin UI is in Hebrew, with large targets and plain words (the draft shows the direction).

## Design direction

Or rejected two rounds of "AI-looking" design (3D chrome, gradients, glows, floating cards).
Look at real sites first, then design. For this shop the references were Tappan, Saatchi Art
and Uprise Art: one large image in the hero, a lot of white space, each painting shown whole on
a clean wall (never cropped), small quiet captions. The paintings supply the colour.
Hebrew is the primary language (RTL); English is the second.

## This machine

- One heavy command at a time, in the foreground (install, build). Never two in parallel.
- Do not run test suites by default.
- Node 24. Blender 5.3 and Python 3.11 with PIL are installed.
- Verify UI in the browser preview before showing it.
