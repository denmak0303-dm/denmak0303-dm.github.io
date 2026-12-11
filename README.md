# Denis Makagonov

[English](https://denmak0303-dm.github.io/) · [Deutsch](https://denmak0303-dm.github.io/de/) · [Русский](https://denmak0303-dm.github.io/ru/)

Personal blog about AI agents, analytics and data engineering. GitHub Pages serves the committed `docs/` directory on `main`. All pages are pre-rendered. The calculator, responsive menu and CSV export work in the browser. The site has no runtime server, tracking scripts or third-party assets.

## Local preview

Use Node.js 20 or newer. The build has no npm dependencies.

```sh
npm run build
npm test
npm run dev
```

Open http://127.0.0.1:4173/ and refresh after editing. Set the PORT environment variable to use a different local port.

## Publish an article

1. Copy `content/routing.json` into a new file under `content/`. Keep English, German and Russian in the same file. Each translation needs a title, description, topic and blocks. Use plain text in each `p`, `h2` or `quote` block.
2. Add a landscape WebP cover in `docs/assets/` using the JSON filename stem. The homepage crops covers to about 2.1 to 1.
3. Insert the article at the top of `articles` in `content/site.mjs`. Its id matches the file stem. Choose a stable lowercase slug and a reading time in minutes.
4. Run `npm run build` and `npm test`. Review the three language versions and commit both the source and generated pages. A push to `main` publishes the changes. If retiring a page, remove its old directory from `docs` too.

## Data projects

The subscription example uses fictional data. Its calculator appears in the article and on the Projects page. See `scripts/build.mjs` for the markup and `docs/assets/site.js` for the calculations. The standalone SQLite query uses the default inputs. The CSV follows the reader’s current inputs.

For an open-data project, publish only the shareable data extract alongside the assets. Include the dataset source, licence, retrieval date and method alongside each visualization. Add translated copy and a static route in the generator. Check the mobile layout, navigation and language links before publishing.

## Assets

Manrope and Inter font licences and the Bootstrap Icons licence are included in `docs/assets`. The Berlin illustration, monogram and article covers were created for this site. The charts used as article covers are illustrations.
