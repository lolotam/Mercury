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
| Content → Partners | Logo cards on Home, the light orbs, and the routes on the globe. A partner's latitude and longitude place its route. The logo cards are pictures, not links; a partner's website is stored but not shown. |
| Pages → Home page, About page, Mission and vision page | The text of each page. Each core value on the Mission and vision page can be given one of four icons; without one it shows its number. |
| Settings → Site settings | Company name, address, phone, email, working hours, social links, the partner and brand counts, and where inquiry emails go |
| Inbox → Inquiries | Messages sent through the contact form |
| Content → Brands, News | Stored for later use. The site does not display them yet. |

A text field left empty falls back to the built-in default copy; that includes the phone, email and working hours, so change them rather than clear them. Social links are hidden while empty. The founding year is stored but not displayed yet.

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

### The first start decides the text

The default copy in `src/content/defaults.ts` is written into the database once, the first time the site starts on an empty database. After that the database is the source: a later change to the defaults does not replace text the database already holds (only a field left empty takes the new default). To bring new default text to a site that has already started, change it in the admin panel, or start again on an empty data volume.

### If the site shows no partners and `/admin` gives an error

The pages are built to stay up when the database cannot be reached: they fall back to the built-in copy and show no partners. If the deployed site looks like that, and `/admin` and every `/api/...` address answer with error 500 ("There was an error initializing Payload"), the content system did not start. The container log says why:

| Log line | Cause | Fix |
|---|---|---|
| `missing secret key. A secret key is needed to secure Payload.` | `PAYLOAD_SECRET` is not set | Set it in the application's environment and redeploy |
| `Unable to open connection to local database /app/data/mercury.db` | The app cannot write to `/app/data` | Mount `/app/data` and `/app/media` as volumes, not as host folders owned by another user. The app runs as user id 1001. |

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

The abstract backdrops in `public/art/` and the capsule photograph in the social share image (`public/brand/og-image.jpg`) were generated with Higgsfield (GPT Image 2.6); The full-size originals are kept locally in `assets/generated/`, which is not committed. The six short clips in `public/video/`, shown in the "Core capabilities" section of Home and played by scrolling, were generated with Higgsfield (MAGI-2); each is named after the icon of the capability it belongs to (see `src/components/home/capability-clips.ts`). They are abstract illustrations: none shows real people, premises or products.

The clips are encoded for scrubbing: 1280×720 H.264 with a keyframe every 5 frames, no audio, and the index at the front of the file. A clip with few keyframes makes the browser decode from far back on every seek, and the scroll stutters. To prepare a replacement clip with FFmpeg:

```bash
ffmpeg -i source.mp4 -an -vf "scale=1280:-2:flags=lanczos" -c:v libx264 -preset slow -crf 24 \
  -g 5 -keyint_min 5 -sc_threshold 0 -bf 0 -pix_fmt yuv420p -movflags +faststart public/video/regulatory.mp4
```

## How the scroll story works

A single WebGL canvas is fixed behind the page. Each chapter in `src/stage/stories.ts` names the pose the stage should hold (where the capsule is, how full it is, whether the globe shows, and so on) for phone, tablet and desktop layouts. `StoryDriver` measures the chapters and builds one GSAP ScrollTrigger timeline that moves the stage from pose to pose as the page scrolls; the Three.js scene reads the current pose every frame.

To change the choreography, edit the poses in `src/stage/stories.ts`. To add a chapter, add a `<Chapter id="...">` to the page and a plan with the same id to the story. On Home, also add its name to `chapters` in `src/i18n/dictionaries/en.ts`, which feeds the side dots.

Wherever the capsule is large (not while it is open or over the globe), the visitor can take hold of it and turn it; `src/components/motion/capsule-grab.ts` handles the pointer and `src/stage/Capsule.tsx` the glide and return.

Visitors who ask their device for reduced motion, and devices without WebGL, get the same content as a plain page with no canvas.

## Arabic

The structure is ready: `ar` is defined in `src/i18n/config.ts` with right-to-left direction, page copy in the CMS is localized (company, partner and brand names are not), and most of the layout uses direction-neutral CSS. To switch Arabic on: enter the Arabic text in the admin panel, add an Arabic dictionary beside `src/i18n/dictionaries/en.ts`, register it in `src/i18n/get-dictionary.ts`, set `enabled: true` for `ar`, and add an Arabic font and a language switcher to the layout and header. Two things are not mirrored yet and need doing then: the 3D choreography (the x positions in `src/stage/stories.ts`) and the position of the hero capsule artwork in `globals.css`.
