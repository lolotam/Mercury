# Mercury International Co. — Website System Design

Status: decisions approved by the owner on 2026-12-01; version 1 of the site is built. Section 14 lists what is built and what is still pending. Items marked **Open** wait on information from the owner.

## 1. Purpose

A corporate website for **Mercury International Co. for Import of Medicines and Medical Supplies W.L.L** (Kuwait), served at `www.mercury-pharma.com`.

| | |
|---|---|
| Primary audience | International manufacturers looking for a distributor in Kuwait |
| Secondary audience | Pharmacies, hospitals and clinics in Kuwait |
| Primary action | "Become a partner / Contact us" |
| Language | English at launch. Arabic and right-to-left layout are built into the structure and switched on later. |
| Devices | Phone, tablet (iPad) and desktop are all first-class targets |

Out of scope for version 1: customer login, ordering, product catalog, product medical claims.

## 2. Decisions

| Topic | Decision |
|---|---|
| Brand name on site | "Mercury International Co."; full legal name in the footer; "Mercury Pharma" is the domain only |
| Pages | Home (long scroll story, includes Partners and Contact), `/about`, `/mission-vision` |
| Signature concept | "The Capsule": the capsule from the logo, as a 3D glass object, accompanies the visitor through the whole scroll. It is slimmer and longer than the logo's capsule, carries the company wordmark as a white imprint on its cap, and sways gently while the page is still. Wherever it is large, the visitor can take hold of it and turn it: with a mouse in every direction, with a finger or a pen sideways only (so swiping up and down still scrolls); on release it glides on and swings back to its place. |
| Scroll model | Smooth continuous scroll; chapters pin while their scene plays; gentle snap to chapter starts (pointer devices only); side-dot navigation on tablet and desktop |
| Theme | Light, with one dark chapter for the globe |
| Reference site | `ultra.com.sa` is inspiration for motion and structure only. Colours, type and assets are Mercury's own. |
| Frontend | React + TypeScript on Next.js (App Router) |
| Backend | Payload CMS inside the same Next.js app: admin panel, content API, contact inquiries |
| Database | SQLite, one file |
| Animation libraries | Three.js (3D), GSAP ScrollTrigger (scroll timeline), Anime.js (logo line-drawing, text and number reveals), mo.js (bursts), Lenis (smooth scroll) |
| Video | HyperFrames renders the site's own scenes to MP4: a hero loop for weak devices and a short launch teaser. Remotion is not used. |
| Generated imagery | Higgsfield, abstract only (glass, liquid, light in brand colours). No generated people, warehouses or products. Cost is shown to the owner before any generation. |
| Partner logos | Official files from each partner's own site, original colours, shown as pictures without links |
| Analytics | Cookie-free, self-hosted (Umami). No consent banner needed. |
| Hosting | Docker image. The owner deploys it to a new Dokploy server; DNS stays on Cloudflare. |

## 3. Architecture

```mermaid
flowchart LR
  V[Visitor browser] -->|HTTPS| CF[Cloudflare DNS / proxy]
  A[Admin browser] -->|HTTPS /admin| CF
  CF --> DK[Dokploy: Traefik]
  DK --> APP

  subgraph APP[One container: Next.js + Payload]
    FE[Public site<br/>React Server Components<br/>+ client 3D stage]
    ADM[Payload admin panel<br/>/admin]
    API[Payload Local API / REST<br/>server actions]
    FE --> API
    ADM --> API
  end

  API --> DB[(SQLite file<br/>volume: /app/data)]
  API --> MEDIA[(Uploads<br/>volume: /app/media)]
  API -->|SMTP| MAIL[Mail server]
  V -. page-view script .-> UM[Umami<br/>separate service]
```

One deployable unit. The public site, the admin panel and the API are the same Next.js process, so there is nothing to keep in sync between a frontend and a backend service. SQLite and uploaded media live on two Docker volumes so they survive redeploys.

### Stack

| Layer | Choice | Version at design time |
|---|---|---|
| Framework | Next.js (App Router), React, TypeScript | Next 16.4, React 19 |
| CMS / API | Payload | 3.94 |
| Database adapter | `@payloadcms/db-sqlite` | 3.94 |
| Styling | Tailwind CSS with brand tokens as CSS variables | 4 |
| 3D | three, `@react-three/fiber`, `@react-three/drei` | three 0.187 |
| Scroll and motion | gsap + ScrollTrigger, lenis, animejs, `@mojs/core` | gsap 3.15, lenis 1.3, animejs 4.5, mo.js 1.7 |
| Validation | zod | 4 |
| Package manager | pnpm | |

## 4. Routes

| Route | What it is |
|---|---|
| `/` | Redirects to `/en` |
| `/en` | Home: the scroll story |
| `/en/about` | About Mercury |
| `/en/mission-vision` | Mission and Vision |
| `/admin` | Payload admin panel (authenticated) |
| `/api/*` | Payload REST and GraphQL API |

The locale is the first path segment. `en` is enabled at launch. `ar` is defined in the locale config with `dir="rtl"` and is switched on once Arabic content exists. Most of the layout uses CSS logical properties. The 3D choreography and the hero artwork position are not mirrored yet; that is part of switching Arabic on.

## 5. Content model (Payload)

Collections:

| Collection | Fields | Who can change it |
|---|---|---|
| `users` | email, password, name | Admins |
| `media` | file, alt text | Admins |
| `partners` | name, logo, country, city, latitude, longitude, website, description (localized), sort order, published | Admins |
| `brands` | name, partner, sort order, published. Structure only in version 1; the site shows the brand count, not a catalog. | Admins |
| `news` | title, summary and body (localized), date, cover, published. Structure only in version 1; no public news page yet. | Admins |
| `inquiries` | name, company, email, phone, country, inquiry type, message, status | Created only by the contact form; read and updated by admins |

Globals (page copy is localized; company and legal names are not):

| Global | Holds |
|---|---|
| `site-settings` | Company names, address, P.O. box, postal code, phone, email, working hours, social links, partner count, brand count, inquiry recipient email |
| `home-page` | Text for each Home chapter |
| `about-page` | Text for the About page |
| `mission-vision-page` | Mission text, vision text, core values (each with an optional icon) |

Latitude and longitude on a partner place its route on the globe. On first start with an empty database the app seeds the verified partners and the default English copy, so a fresh deploy shows a complete site.

## 6. The scroll story

One WebGL canvas is fixed behind the page for the whole visit. HTML chapters scroll over it.

```mermaid
flowchart LR
  S[Scroll position] --> L[Lenis smooth scroll]
  L --> ST[GSAP ScrollTrigger<br/>master timeline, scrubbed]
  ST --> SS[Stage state<br/>plain object of numbers]
  SS --> R3F[Three.js scene<br/>reads state every frame]
  ST --> DOM[Chapter text, counters, logos]
```

GSAP owns time. The master timeline tweens a plain "stage state" object (capsule position, rotation and scale, liquid level, cap opening, globe visibility, orb spread, particle spread, ribbon progress, background mix). The Three.js scene only reads that object and eases toward it, so the 3D and the HTML follow one source and settle on the same state.

Home chapters:

| # | Chapter | 3D | HTML |
|---|---|---|---|
| 1 | Hero | A drawn outline of the capsule (Anime.js line-drawing) hands over to the glass capsule; its liquid sloshes with scroll speed and the capsule leans toward the pointer | Headline, primary and secondary buttons |
| 2 | About | Capsule moves aside and settles | Short introduction, link to `/about` |
| 3 | Global reach (dark) | Dotted globe; routes from each partner country converge on Kuwait; capsule travels the route | Partner countries, leading to Kuwait |
| 4 | Partners | Cap twists off; one light orb per partner flies out | mo.js burst, partner logo cards (pictures only; the owner chose on 2026-12-01 not to link to partner sites) |
| 5 | Numbers | One particle per brand spirals out of the capsule into a halo | Partner, brand and country counters (Anime.js) |
| 6 | Mission and Vision | The logo's orange-red-blue band becomes a flowing ribbon | Mission and vision teasers, link to `/mission-vision` |
| 7 | Contact | Capsule withdraws; the ribbon fades | Inquiry form, address, footer |

Between About and Global reach, a "What we do" chapter lists the three services, each with a short abstract video clip played by scrolling: the chapter pins and the three clips play one after another, forward when scrolling down and back when scrolling up. On phones the cards stack and each clip follows its own card up the screen.

`/about` and `/mission-vision` reuse the same stage with shorter keyframe sets.

On `/mission-vision` the core values are stations on a vertical rail in the brand gradient. The rail fills with the scroll, each value's card rises into place as the rail nears it, and when the rail reaches a value its node lights up, a mo.js burst fires and its icon is drawn by pen (Anime.js). The rail and cards follow the scroll in both directions. On desktops the capsule stands beside the rail and fills up as the values arrive.

Every partner orb, route and logo card is generated from the `partners` collection, so adding a partner in the admin panel adds it to the story.

## 7. Responsive and performance strategy

Layout is mobile-first with three layout ranges: phone (below 768 px), tablet (768 to 1199 px), desktop (1200 px and up). The 3D stage has its own keyframes for each range, chosen to keep the capsule clear of the text.

Render quality adapts to the device:

| Tier | Typical device | What changes |
|---|---|---|
| High | Desktop, recent laptop | Refractive glass with colour dispersion, full globe density, pixel ratio up to 2 |
| Medium | iPad, mid-range laptop | Refractive glass without dispersion, full globe density, coarser route geometry, pixel ratio up to 1.5 |
| Low | Phones | Lightweight glass, half the globe dots, coarsest route geometry, no antialiasing, pixel ratio up to 1.5 |
| Static | Reduced-motion setting, or no WebGL | No canvas, no pinning. A flat drawing of the capsule stands in for the 3D one. A rendered video loop can replace it later. |

The tier is chosen from viewport size, pointer type, CPU cores and device memory, and steps down automatically if the frame rate drops. The 3D bundle is loaded only in the browser and only after the first paint, so text is readable before the scene starts.

Accessibility: all content is real HTML that reads in order without the canvas; focus states are visible; `prefers-reduced-motion` disables pinning, scrubbing and the canvas.

## 8. Contact inquiry flow

1. Visitor submits the form (name, company, email, phone, country, type, message).
2. A server action drops bot submissions (honeypot field), rate-limits by visitor address (5 per 10 minutes) and for the whole site (60 per 10 minutes) and validates the input (zod).
3. The inquiry is stored in the `inquiries` collection.
4. If SMTP is configured and an inquiry recipient is set in `site-settings` (empty by default), an email goes to that recipient.
5. The visitor sees a confirmation. A failed email never loses the inquiry, because it is already stored. A refused submission gives the form back with everything the visitor typed.

## 9. Security

- The admin panel requires a Payload login. The first admin account is created on first visit to `/admin`.
- `inquiries` cannot be read or listed publicly.
- Secrets (`PAYLOAD_SECRET`, SMTP credentials) come from environment variables, never from the repository.
- User-entered text is rendered as text, never as HTML.
- Uploads are limited to images.

## 10. Deployment

Delivered as a `Dockerfile` and a `docker-compose.yml`. The owner deploys them on a new Dokploy server.

| Item | Value |
|---|---|
| Image | Multi-stage build, Next.js standalone output, non-root user |
| Port | 3000 |
| Volumes | `/app/data` (SQLite file), `/app/media` (uploads) |
| Required env | `PAYLOAD_SECRET` |
| Optional env | `DATABASE_URL` (image default `file:/app/data/mercury.db`), `NEXT_PUBLIC_SITE_URL` (compose default `https://www.mercury-pharma.com`), `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `NEXT_PUBLIC_UMAMI_SRC`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `MEDIA_DIR`, `SEED_ASSETS_DIR` |
| Schema | Migrations in `src/migrations` are applied when the server starts in production |
| Backups | Copy the two volumes. SQLite is a single file. |

Umami runs as its own service (Dokploy offers it as a template). The site loads its script only when the two Umami variables are set.

Version control: local Git repository now; a private GitHub repository when the owner is ready to connect Dokploy.

## 11. Brand tokens

Sampled from the supplied logo file:

| Token | Value | Use |
|---|---|---|
| Steel blue | `#5A92AD` | Primary brand colour, capsule cap, headings accents |
| Orange | `#EF924A` | Gradient start, liquid highlight |
| Red | `#BD2031` | Gradient middle, liquid |
| Brand gradient | orange → red → steel blue | Ribbon, rules, key accents |

Text and action colours are darker shades derived from the steel blue so that body text and buttons meet WCAG AA contrast on white.

Typefaces: Sora for headings, Manrope for body text. An Arabic typeface is added when the Arabic locale is switched on.

The supplied logo is flat artwork on white; `scripts/prepare-brand-assets.mjs` cuts it out to a transparent background. The site still shows it on white (the solid white header pill, and a white plate in the dark footer), because its steel blue and grey need a light ground to read well.

## 12. Partners at launch

Nine partners are verified from their own websites. The owner states ten; the tenth is **Open**.

| Partner | Country | Website |
|---|---|---|
| Buona | Italy | buona.it |
| Nabiqasim Industries | Pakistan | nabiqasim.com |
| ZIM Laboratories | India | zimlab.in |
| NTC | Italy | ntcpharma.com |
| Aesculapius Farmaceutici | Italy | aesculapius.it |
| Humarian | United States | humarian.com |
| Neutec | Türkiye | neutec.com.tr |
| Otosan | Italy | otosan.com |
| Arafarma Group | Spain | arafarma.com |

## 13. Open items (owner)

- Name, website and logo of the tenth partner.
- Which days the working hours apply to. The owner supplied the phone, email and hours (8:30 am to 4:00 pm) on 2026-12-01, without the days.
- Social links: hidden until supplied. Founding year: stored, not displayed yet.
- Review of the remaining drafted copy. The owner supplied the slogan, the Home hero, the mission, the vision and the core values on 2026-12-01; the About page and the other Home chapters are still the draft, and still speak of Kuwait where the owner's wording speaks of the Gulf.
- Confirmation that each partner permits use of its logo on this site.
- SMTP account for inquiry emails.
- A vector (SVG) version of the Mercury logo, so it stays sharp at any size. The site currently uses a cut-out of the supplied PNG.
- The live deployment at `www.mercury-pharma.com` did not start its content system when checked on 2026-12-01 (see "If the site shows no partners" in the README); it needs its environment or volumes corrected on the server.

## 14. Build status

| Part | Status |
|---|---|
| Home, About, Mission and Vision pages | Built |
| 3D stage: capsule, liquid, globe with routes, partner orbs, brand particles, ribbon | Built |
| Phone, tablet and desktop layouts; reduced-motion fallback | Built |
| Admin panel, content model, first-start seed, contact inquiries | Built |
| Dockerfile and compose file | Built |
| Higgsfield abstract imagery | Built: three backdrops for the inner pages, the social share image, and three short clips in the "What we do" chapter of Home. The clips are re-encoded for scrubbing (720p, a keyframe every 5 frames). |
| HyperFrames hero loop and launch teaser | Not started |
| Arabic content and right-to-left launch | Structure only |
| Umami analytics service | Site-side hook built; the Umami service itself is deployed separately |
