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

| Path                                      | What                                                  |
| ----------------------------------------- | ----------------------------------------------------- |
| `app/page.tsx`                            | The page and its scroll choreography                  |
| `components/Header.tsx`                   | The "sebastian" heading that slides up as you scroll  |
| `components/ExperienceCloud.tsx`          | Desktop-only skill cloud that fades out per character |
| `components/TypewriterText.tsx`           | Typewriter messages on the mobile laptop screen       |
| `components/Profile.tsx`                  | Photo and intro                                       |
| `data/experienceData.tsx`                 | Words and links shown in the experience cloud         |
| `app/icon.tsx`, `app/opengraph-image.tsx` | Generated favicon and link-preview image              |
