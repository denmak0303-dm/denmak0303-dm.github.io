# Denis Makagonov

[English](https://denmak.ai/) · [Deutsch](https://denmak.ai/de/) · [Русский](https://denmak.ai/ru/)

Personal blog about AI agents, analytics and data engineering. GitHub Pages serves the committed `docs/` directory on `main`. All pages are pre-rendered. The calculator, responsive menu and CSV export work in the browser. The site serves its fonts, scripts and illustrations locally, with no tracking scripts.

## Rights and policies

© 2026 Denis Makagonov. All rights reserved where applicable. This public repository grants no blanket licence to republish articles, illustrations, code or data. Statutory exceptions, existing licences, third-party rights and permissions under GitHub's terms remain unaffected.

| English | Deutsch | Русский |
|---|---|---|
| [Privacy](docs/privacy/index.html) | [Datenschutz](docs/de/privacy/index.html) | [Конфиденциальность](docs/ru/privacy/index.html) |
| [Copyright](docs/copyright/index.html) | [Urheberrecht](docs/de/copyright/index.html) | [Авторские права](docs/ru/copyright/index.html) |
| [Data and corrections](docs/data-policy/index.html) | [Daten und Korrekturen](docs/de/data-policy/index.html) | [Данные и исправления](docs/ru/data-policy/index.html) |

Edit the three language versions together in `content/privacy.mjs`, `content/rights.mjs` and `content/publication.mjs`. Update the review date in `scripts/policies.mjs`. Reassess the privacy notice before adding external embeds, analytics, a form or a new hosting provider.

## Local preview

The build uses `origin` in `content/site.mjs` for the GitHub Pages domain in `docs/CNAME`, canonical URLs, language links and the sitemap.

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

For research posts, see `content/hidden-prompts.json`. Define HTTPS links once in `sources` and use `[localized label][key]` in the text. Register the article route and its approved links in `tests/site.test.mjs`. The `shares` chart uses counts and a common denominator. The `rates` table takes percentages in each row, so 3.9 displays as 3.9%. Keep the translated labels in the same order as the data.

In `content/robots-txt.json`, the `visits` table pairs page requests with correct answers for each group. The build combines the two groups for the default view and uses `trialsPerGroup` to calculate the scores. Links starting with `/articles/` point to the earlier article in the reader’s language.

The optional `part` number in `content/site.mjs` controls the series index and reading order. Homepage and archive listings use the array order. The `bars`, `pairs` and `choice` blocks use shared percentages and localized labels. Use `grid` for text and examples with formatted numbers. The monthly comparison uses two raw numeric columns and calculates the percentage change at build time. Keep the sources and expected values in `tests/site.test.mjs` in sync with the paper when editing the figures.

## Data projects

The subscription example uses fictional data. Its calculator appears in the article and on the Projects page. See `scripts/build.mjs` for the markup and `docs/assets/site.js` for the calculations. The standalone SQLite query uses the default inputs. The CSV follows the reader’s current inputs.

### Review before committing data

- Keep confidential research, personal data, unapproved extracts, private correspondence and credentials outside this public repository. Every tracked branch and historical commit may be copied.
- Verify the original publisher, source URL, release or retrieval date, licence, attribution and permission to redistribute derivatives. When redistribution is uncertain, link to the original source and omit the file.
- Publish only the minimum approved extract. Check identifiers, free text, metadata, small groups and combinations that could identify people. Aggregate, suppress or withhold the data as needed.
- Label synthetic material. Document units, filters, transformations, assumptions, rounding and limitations. Reproduce the result from the released files. Review calculated exports as well as visible charts.
- Add the release notes and reuse terms in all three languages. Review each new file and update the approved file list in `tests/site.test.mjs` only after review. The filename test cannot establish privacy or licence compliance.
- Inspect the staged diff, build and test. For a confirmed error, update the affected outputs and translations together and record the date, correction and impact beside the affected analysis.

## Assets

Manrope and Inter font licences and the Bootstrap Icons licence are included in `docs/assets`. The Berlin illustration, monogram and article covers were created for this site. The charts used as article covers are illustrations.
