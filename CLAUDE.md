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

All content is rows in `entries` (`collection` + JSON `data`). A new site declares its own
collections in `src/site/collections.ts`; no migration is needed for new content types.

## Running it

- `npm run dev` → http://localhost:3000. Start it from the Terminal panel, not from Bash.
- **Preview mode:** with no `DATABASE_URL` the site serves `seed-data.json` read-only and the
  admin opens without a login (development only). Saving and uploads are refused with a clear
  message. In production without a database the admin stays locked.
- With a database: `npm run db:push` (creates the tables), then `npm run db:seed` (loads the
  starting content and creates the admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
- Check before finishing: `npx tsc --noEmit`, and `npx next build` with the dev server stopped.
- Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before using an
  API you have not used here yet (`proxy.ts` replaces middleware; `params` are Promises).

## Not done yet (as of 2026-11-17)

- Never run against a real database or Blob store: saving, login, uploads and the seed script
  are written but untested end to end.
- Print sizes for "prints available", drag-and-drop ordering (arrows for now), SEO files
  (sitemap, Open Graph images), a 39 MB video of the Royal Family painting that must be
  uploaded through the admin rather than committed.
- Not deployed. No GitHub remote yet.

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
