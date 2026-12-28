# Marble Stoops

A utility-first public civic reference for Baltimore City—bringing together certified ballot archives, a searchable edition of the Baltimore City Charter, and a plain-language Civic Glossary—while serving as the open research foundation for a book written in public on the history of the politics of community development in Baltimore. Built with Quarto and R.

Published URL: https://andersoneverett.github.io/marblestoops/

## Requirements

- [R](https://cran.r-project.org/) (4.2 or newer; CI pinned to `4.6.2`)
- [Quarto CLI](https://quarto.org/docs/get-started/) (CI pinned to `1.11.10`)
- R packages listed in `DESCRIPTION`: `knitr`, `rmarkdown`, `xml2`, `ggplot2`, and `yaml`

Install the required R packages once from R:

```r
install.packages(c("knitr", "rmarkdown", "xml2", "ggplot2", "yaml"))
```

## Build and preview locally

Measure pages (`ballots/*/question-*/`) and Charter pages (`charter/`) are generated from source files in `data/` and are not committed to Git. Run the root `build.R` script so those generated pages are created and validated before Quarto runs.

Build the project into `docs/`:

```sh
Rscript build.R
```

Build and start a live local preview server:

```sh
Rscript build.R preview
```

`build.R` runs the full pipeline in order:

1. `scripts/build_charter.R` — generates `charter/*.qmd` and `charter/charter-index.json` (314 sections across all 11 articles) from `data/charter.xml`, `data/charter.csv`, `data/charter_links.csv`, and `glossary.yml` (including per-article first-occurrence glossary tooltips and reciprocal ballot measure links)
2. `scripts/build_measures.R` — generates static `ballots/<year>/question-<letter>/index.qmd` pages from `data/measures.csv` and `data/charter_links.csv` (with automatic first-occurrence links to `glossary.yml`, direct Charter section links, and inline Charter preview buttons)
3. `quarto render` (or `quarto preview`) — runs `scripts/check.R` and `scripts/test_publication.R` via `pre-render`, then renders into `docs/`

## Civic Glossary, self-hosted assets & reader features

- **Glossary, shortcodes & backlinks**: Plain-language definitions live in `glossary.yml` and render on `glossary.qmd` as a searchable A–Z directory with jump links, `#term-<slug>` anchors, and **Appears in** backlinks to Ballot Archive measures. Automatic linking in `R/publication.R` supports regular plurals and case-sensitive acronyms (`TIF`, `ABCD`, `PILOT`, `BMZA`, `OIG`, `CLT`, `VBN`, `CIP`, `HUR`). Shortcodes (`{{< glossary "term" >}}`) are backed by a self-contained Quarto extension in `_extensions/glossary/` (matching the `glossary:` config in `_quarto.yml`), so offline and CI builds work with zero extra downloads.
- **Self-hosted fonts, zero-dependency JS & JSON-LD**: `_extensions/site-assets/` bundles self-hosted `Fraunces`, `Newsreader`, `Public Sans`, and `Caveat` (handwriting accents) variable `.woff2` fonts (`fonts.css`), consolidated client-side JavaScript (`site.js` for glossary popups, section-level City Charter search via `charter-index.json`, inline Charter previews on measure pages, URL-synced Ballot Archive filtering/sorting with live bond totals, in-article Charter and Glossary filters, one-click `#` copy-link buttons, a quiet **Cite this page** drawer in Plain/Chicago/APA formats, `/` keyboard search focus, a browser-only **Meeting handout** reading list builder via `localStorage`, and selective offline service worker registration), and per-page JSON-LD structured data (`WebSite`, `DefinedTermSet`, `Article`, `WebPage`). No third-party font CDNs or inline `<script>` tags are used.
- **Selective offline PWA**: `manifest.webmanifest` and `sw.js` let residents install and read stable reference pages (`charter/`, `ballots/`, `glossary.html`, `charter-index.json`, fonts, and images) offline via Stale-While-Revalidate, while keeping evolving book chapters (`chapters/`), the homepage, and site CSS/JS Network-First so new drafts appear immediately when online.
- **Charter ↔ Ballot cross-linking**: `data/charter_links.csv` maps Charter Change ballot measures to their exact City Charter articles and sections, rendering bidirectional links and lazy inline text previews across both sections of the site.
- **Public data, licensing & citation**: `_quarto.yml` publishes `data/measures.csv`, `data/ballots.csv`, `data/charter_links.csv`, `data/sources.csv`, and `glossary.yml` directly into `docs/` and links them from `about.qmd` (`#download-data`). Code is MIT-licensed and datasets/text are CC BY 4.0 (`LICENSE`), with repository citation metadata in `CITATION.cff`.

## Project structure

- `index.qmd`, `ballots/index.qmd`, `glossary.qmd`, `about.qmd`, `privacy.qmd`, `404.qmd` — public pages
- `chapters/01.qmd`–`05.qmd` — unlisted chapter previews (`noindex`, `search: false`) reserved for drafting
- `glossary.yml` & `glossary.qmd` — central Civic Glossary data and A–Z directory
- `_extensions/` — local Quarto extensions (`glossary/` for shortcodes, `site-assets/` for self-hosted fonts, `site.js`, manifest injection, and JSON-LD)
- `manifest.webmanifest` & `sw.js` — selective offline PWA manifest and service worker
- `data/` — structured source records (`ballots.csv`, `measures.csv`, `charter_links.csv`, `sources.csv`, `datasets.csv`, `chapters.csv`, `charter.csv`, `charter-release.txt`, `charter.xml`, and local `data/raw/` staging)
- `_ballot_text/` — verbatim official ballot wording fragments
- `images/` — documentary visual assets (`hero-pink-house.jpg`, responsive `hero-pink-house-640.webp` and `hero-pink-house-1152.webp`, earlier `hero-stoops.png` and variants, `1200×630` Open Graph preview `og-stoops.jpg`, and `favicon.svg`)
- `styles.scss` — light-only editorial theme (`cosmo` with self-hosted `Fraunces`, `Newsreader`, `Public Sans`, and `Caveat` (handwriting accents)) and `@media print` rules
- `LICENSE`, `CITATION.cff`, `.pa11yci.json` — dual MIT + CC BY 4.0 licensing, citation metadata, and axe WCAG 2.1 AA accessibility check config
- `.github/workflows/` — SHA-pinned GitHub Actions for publishing + axe accessibility checks (`publish.yml`), weekly concurrent `lychee` link checking (`links.yml`), and Charter citation diagnostics (`diagnose-charter.yml`)
- [AGENTS.md](AGENTS.md) — contributor and editorial workflow notes
