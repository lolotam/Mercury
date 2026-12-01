# Mercury International Co. — website

Corporate website for Mercury International Co. for Import of Medicines and Medical Supplies W.L.L (Kuwait), built for `www.mercury-pharma.com`.

One application holds everything: the public site, the admin panel and the API (Next.js + Payload CMS), with a SQLite database. The design and the decisions behind it are in [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md).

## Run it locally

Requires Node.js 22 (22.23.5 or newer), 24 (24.22.3 or newer) or 26.13.1 and newer, and pnpm 9 or newer.

```bash
pnpm install
cp .env.example .env      # then set PAYLOAD_SECRET to any long random string
pnpm dev
```

- Site: http://localhost:3000 (redirects to `/en`)
- Admin panel: http://localhost:3000/admin — the first visit asks you to create the administrator account.

On first start with an empty database the app creates the nine verified partners with their logos and the default English copy, so the site is complete straight away.

## Pages

| Address | Page |
|---|---|
| `/en` | Home: the scroll story (hero, about, what we do, global reach, partners, numbers, mission and vision, contact) |
| `/en/about` | About |
| `/en/mission-vision` | Mission and vision |
| `/admin` | Admin panel |

## Editing content

Everything visitors read is edited in the admin panel:

| In the admin panel | What it controls |
|---|---|
| Content → Partners | Logo cards on Home, the light orbs, and the routes on the globe. A partner's latitude and longitude place its route. |
| Pages → Home page, About page, Mission and vision page | The text of each page |
| Settings → Site settings | Company name, address, phone, email, working hours, social links, the partner and brand counts, and where inquiry emails go |
| Inbox → Inquiries | Messages sent through the contact form |
| Content → Brands, News | Stored for later use. The site does not display them yet. |

A text field left empty falls back to the built-in default copy. Phone, email and working hours have no default: while empty they show as a dashed "To be added" marker in development and are hidden in production (set `NEXT_PUBLIC_SHOW_PLACEHOLDERS=true` to show the markers there too). Social links are hidden while empty. The founding year is stored but not displayed yet.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build` | Production build. It produces the standalone server that the Docker image runs; run production with Docker (below), on its own database, never the development one. |
| `pnpm test:int` | Unit and integration tests (Vitest). The CMS tests use a throwaway database in `test-data/`. |
| `pnpm test:e2e` | Browser tests (Playwright) against `pnpm dev` |
| `pnpm lint` / `pnpm typecheck` | ESLint / TypeScript |
| `pnpm generate:types` | Regenerate `src/payload-types.ts` after changing a collection or global |
| `pnpm payload migrate:create <name>` | Create a database migration after changing a collection or global. Production applies migrations automatically on start. |
| `pnpm generate:globe` | Rebuild the globe's land dots (`public/data/globe-dots.json`) |
| `node scripts/prepare-brand-assets.mjs` | Re-cut the header and footer logo files, with a transparent background, from `logos/mercury-logo.png` |

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `PAYLOAD_SECRET` | yes | Signs admin sessions. Use a long random string and keep it private. |
| `DATABASE_URL` | no | SQLite file. Default `file:./data/mercury.db`; the Docker image uses `file:/app/data/mercury.db`. |
| `NEXT_PUBLIC_SITE_URL` | recommended | Public address of the site, used in page metadata |
| `MEDIA_DIR`, `SEED_ASSETS_DIR` | no | Where uploads and the first-start logo files live. Defaults: `./media`, `./seed-assets`. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | no | Send an email for each inquiry. This also needs "Inquiry recipient email" filled in under Settings → Site settings (empty by default). Without both, inquiries are only saved in the Inbox. |
| `NEXT_PUBLIC_UMAMI_SRC`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | no | Load the Umami analytics script. Both must be set. |
| `NEXT_PUBLIC_SHOW_PLACEHOLDERS` | no | `true` shows "To be added" markers for missing contact details in production |

## Deploy with Docker

```bash
cp .env.example .env      # set PAYLOAD_SECRET (openssl rand -hex 32) and NEXT_PUBLIC_SITE_URL
docker compose up -d --build
```

The container listens on port 3000 and keeps its data in two volumes:

| Volume | Mounted at | Holds |
|---|---|---|
| `mercury-data` | `/app/data` | The SQLite database |
| `mercury-media` | `/app/media` | Images uploaded in the admin panel |

Back up both volumes. Serve the site over HTTPS (Dokploy does this when you attach the domain): with an `https://` `NEXT_PUBLIC_SITE_URL`, the admin login cookie is sent over HTTPS only, so signing in at a plain `http://server-ip:3000` address will silently fail. On first start the container applies the database migrations, seeds the partners and default copy, and is then ready; open `/admin` to create the administrator account.

On Dokploy, create an application from this repository using the `Dockerfile` (or the compose file), set the environment variables above, mount the two volumes and point the domain at port 3000.

## Project layout

```
src/
  app/(frontend)/[locale]/   Public pages and layout
  app/(payload)/             Admin panel and API (generated by Payload)
  collections/, globals/     CMS content model
  content/                   Default copy, and queries that read the CMS with fallbacks
  components/                Header, footer, chapters, contact form, motion providers
  stage/                     The 3D stage: poses, scroll timeline, capsule, globe, orbs, particles, ribbon
  seed/                      First-start data
  migrations/                Production database migrations
  i18n/                      Locales and interface text
seed-assets/partners/        Partner logo files used by the seed
scripts/                     Asset generators
tests/                       Vitest (int) and Playwright (e2e)
```

## Generated artwork

The abstract backdrops in `public/art/` and the capsule photograph in the social share image (`public/brand/og-image.jpg`) were generated with Higgsfield (GPT Image 2.6); The full-size originals are kept locally in `assets/generated/`, which is not committed. The three short clips in `public/video/`, shown in the "What we do" section of Home and played by scrolling, were generated with Higgsfield (MAGI-2). They are abstract illustrations: none shows real people, premises or products.

## How the scroll story works

A single WebGL canvas is fixed behind the page. Each chapter in `src/stage/stories.ts` names the pose the stage should hold (where the capsule is, how full it is, whether the globe shows, and so on) for phone, tablet and desktop layouts. `StoryDriver` measures the chapters and builds one GSAP ScrollTrigger timeline that moves the stage from pose to pose as the page scrolls; the Three.js scene reads the current pose every frame.

To change the choreography, edit the poses in `src/stage/stories.ts`. To add a chapter, add a `<Chapter id="...">` to the page and a plan with the same id to the story. On Home, also add its name to `chapters` in `src/i18n/dictionaries/en.ts`, which feeds the side dots.

Wherever the capsule is large (not while it is open or over the globe), the visitor can take hold of it and turn it; `src/components/motion/capsule-grab.ts` handles the pointer and `src/stage/Capsule.tsx` the glide and return.

Visitors who ask their device for reduced motion, and devices without WebGL, get the same content as a plain page with no canvas.

## Arabic

The structure is ready: `ar` is defined in `src/i18n/config.ts` with right-to-left direction, page copy in the CMS is localized (company, partner and brand names are not), and most of the layout uses direction-neutral CSS. To switch Arabic on: enter the Arabic text in the admin panel, add an Arabic dictionary beside `src/i18n/dictionaries/en.ts`, register it in `src/i18n/get-dictionary.ts`, set `enabled: true` for `ar`, and add an Arabic font and a language switcher to the layout and header. Two things are not mirrored yet and need doing then: the 3D choreography (the x positions in `src/stage/stories.ts`) and the position of the hero capsule artwork in `globals.css`.
