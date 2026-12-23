# Muhammad Alfan — Portfolio Redesign

Redesigned editorial portfolio website for **Muhammad Alfan** (Graphic Designer · UI/UX Designer · Frontend Developer), built on branch `feature/portfolio-redesign`.

## Creative Direction

- **Palette:** Cobalt Blue (`#2824DC`, sampled from the Figma `NEW PORTFOLIO` file) balanced with Obsidian (`#0B0A0F` / `#17151D`), Warm Gallery Paper (`#F7F6F2`), and neutral greys.
- **Typography:** `Inter Tight` (display & UI), `Instrument Serif` (italic editorial accents), and `JetBrains Mono` (specimen indexing & metadata).
- **Motion:** Smooth scrolling with Lenis synchronized to GSAP + ScrollTrigger, masked line reveals, magnetic CTAs, vertical rolling-text link hovers, optical chromatic cobalt refraction canvas, contextual desktop cursor, and route shutter transitions — with full `prefers-reduced-motion` support.
- **Content Integrity:** 3 full UI/UX case studies (`Transportech.ai — Driver App`, `Driver Scoring`, `Showty Beauty`) plus 25 clean visual showcases using verified original imagery and zero fictional descriptions or placeholder metrics.

## Tech Stack

- React 18 + Vite 6
- Tailwind CSS v4
- GSAP 3 + ScrollTrigger
- Lenis
- React Router v7
- Lucide React

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deployment

Includes `vercel.json` for SPA route rewrites and static caching headers on Vercel. No environment variables are required.

## Structure

- `src/styles/` — Design tokens (`tokens.css`) and global utilities (`global.css`)
- `src/data/` — Verified profile, experience, recognition, and 28-project dataset
- `src/components/` — Layout chrome, custom cursor, lightbox, contact drawer, and motion primitives
- `src/sections/` — Editorial homepage bands (Hero, Selected Works, About, Experience, Capabilities, Process, Contact)
- `src/pages/` — `HomePage`, `WorkArchivePage` (`/work`), and `ProjectDetailPage` (`/work/:slug`)
