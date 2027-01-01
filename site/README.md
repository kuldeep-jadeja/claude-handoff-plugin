# handoff website

One page in the Marker design: white paper and four highlighter pens. A long chat is marked up as you scroll, `/clear` wipes it, and the marked lines become the note. It lives apart from the plugin and adds nothing to it at run time.

Astro builds it to plain HTML. What ships is that HTML with its styles inline, two fonts, and one small script with [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling.

```bash
cd site
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
```

- **The page** is `src/pages/index.astro`.
- **Words** are in `src/content.ts`. They repeat the README and docs, so change those first.
- **Colours, type and spacing** are in `src/styles.css`. The page is light only.
- **The marker** is `src/marker.ts`: the pointer on the headline, the chat scene, and the safety paragraph.
- **Smooth scrolling, copy buttons and tabs** are in `src/main.ts`. Touch screens keep their own scrolling.
- **Without JavaScript or with reduced motion** the chat is a plain paragraph with its four lines marked, and scrolling is the browser's own.
- **The headline font** is Newsreader at weight 400 only, which is 61 kB instead of 139 kB. To add another weight, cut it again from `@fontsource-variable/newsreader` (`newsreader-latin-opsz-normal.woff2`) with `fonttools varLib.instancer`.

## Publish on Cloudflare

In Cloudflare, create a Worker from this GitHub repository with these build settings:

| Setting | Value |
| :-- | :-- |
| Name | `claude-handoff-plugin` (must match `wrangler.jsonc`) |
| Root directory | `site` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Each push to `main` then deploys. The site's address is in `astro.config.mjs` and fills in the canonical link, the sitemap and the link preview image. Change it there when the site gets its own domain.

From your own machine: `npm run build && npx wrangler deploy`.
