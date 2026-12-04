# seb-portfolio

Source for [sebastiandersson.dev](https://sebastiandersson.dev), my one-page portfolio.

Built with Next.js (App Router), React, Tailwind CSS v4 and [Motion](https://motion.dev) for the scroll-driven animations.

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

## Where things live

| Path                                                 | What                                                 |
| ---------------------------------------------------- | ---------------------------------------------------- |
| `app/page.tsx`                                       | The page, plus its JSON-LD structured data           |
| `components/ParticleHero.tsx`                        | Particles that spell the name, then become the photo |
| `components/TopBar.tsx`                              | Top bar that slides in after the hero                |
| `components/About.tsx`                               | Bio, AI agents work, hobbies and contact sections    |
| `lib/tilt.ts`                                        | Shared phone-tilt input for the mobile effects       |
| `data/about.ts`, `data/contact.ts`                   | All the text and links on the page                   |
| `lib/site.ts`                                        | Site URL, title and description used everywhere      |
| `lib/jsonld.ts`                                      | schema.org Person and ProfilePage data               |
| `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts` | Crawler and install files                            |
| `app/llms.txt/route.ts`                              | The page as Markdown for AI tools                    |
| `app/icon.tsx`, `app/opengraph-image.tsx`            | Generated favicon and link-preview image             |
