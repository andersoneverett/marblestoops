# Marble Stoops

A public civic reference for Baltimore City—bringing together certified 2024 and 2026 ballot archives, a searchable edition of the Baltimore City Charter, and a plain-language civic glossary. Built with Quarto and R.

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

1. `scripts/build_charter.R` — generates `charter/*.qmd` from `data/charter.xml`, `data/charter.csv`, `data/charter_links.csv`, and `glossary.yml` (including per-article first-occurrence glossary tooltips and reciprocal ballot measure links)
2. `scripts/build_measures.R` — generates static `ballots/<year>/question-<letter>/index.qmd` pages from `data/measures.csv` and `data/charter_links.csv` (with automatic first-occurrence links to `glossary.yml` and direct Charter section links)
3. `quarto render` (or `quarto preview`) — runs `scripts/check.R` and `scripts/test_publication.R` via `pre-render`, then renders into `docs/`

## Civic glossary, self-hosted assets & reader features

- **Glossary, shortcodes & backlinks**: Plain-language definitions live in `glossary.yml` and render on `glossary.qmd` as a searchable A–Z directory with jump links, `#term-<slug>` anchors, and **Appears in** backlinks to Ballot Archive measures. Automatic linking in `R/publication.R` supports regular plurals and case-sensitive acronyms (`TIF`, `ABCD`, `PILOT`, `BMZA`, `OIG`, `CLT`, `VBN`, `CIP`, `HUR`). Shortcodes (`{{< glossary "term" >}}`) are backed by a self-contained Quarto extension in `_extensions/glossary/` (matching the `glossary:` config in `_quarto.yml`), so offline and CI builds work with zero extra downloads.
- **Self-hosted fonts, scripts & JSON-LD**: `_extensions/site-assets/` bundles self-hosted `Fraunces`, `Newsreader`, and `Public Sans` variable `.woff2` fonts (`fonts.css`), consolidated client-side JavaScript (`site.js` for glossary popups, Glossary filtering, shareable URL-synced Ballot Archive filters, in-article Charter section filtering, and one-click `#` copy-link buttons), and per-page JSON-LD structured data (`WebSite`, `DefinedTermSet`, `Article`, `WebPage`). No third-party font CDNs or inline `<script>` tags are used.
- **Charter ↔ Ballot cross-linking**: `data/charter_links.csv` maps Charter Change ballot measures to their exact City Charter articles and sections, rendering bidirectional links across both sections of the site.
- **Public data downloads**: `_quarto.yml` publishes `data/measures.csv`, `data/ballots.csv`, `data/charter_links.csv`, `data/sources.csv`, and `glossary.yml` directly into `docs/` and links them from `about.qmd` (`#download-data`).

## Project structure

- `index.qmd`, `ballots/index.qmd`, `glossary.qmd`, `about.qmd`, `privacy.qmd` — public pages
- `chapters/01.qmd`–`05.qmd` — unlisted chapter previews (`noindex`, `search: false`) reserved for drafting
- `glossary.yml` & `glossary.qmd` — central civic glossary data and A–Z directory
- `_extensions/` — local Quarto extensions (`glossary/` for shortcodes, `site-assets/` for self-hosted fonts, `site.js`, and JSON-LD)
- `data/` — structured source records (`ballots.csv`, `measures.csv`, `charter_links.csv`, `sources.csv`, `datasets.csv`, `chapters.csv`, `charter.csv`, `charter-release.txt`, `charter.xml`, and local `data/raw/` staging)
- `_ballot_text/` — verbatim official ballot wording fragments
- `images/` — documentary visual assets (`hero-stoops.png`, responsive `hero-stoops-640.webp` and `hero-stoops-1152.webp`, and `1200×630` Open Graph preview `og-stoops.jpg`)
- `styles.scss` — light-only editorial theme (`cosmo` with self-hosted `Fraunces`, `Newsreader`, and `Public Sans`) and `@media print` rules
- `.github/workflows/` — SHA-pinned GitHub Actions for publishing (`publish.yml`), weekly concurrent `lychee` link checking (`links.yml`), and Charter citation diagnostics (`diagnose-charter.yml`)
- [AGENTS.md](AGENTS.md) — contributor and editorial workflow notes
