# Marble Stoops Roadmap

**North Star:** A utility-first public civic reference for Baltimore City that serves as the open research foundation for a book written in public on the history of the politics of community development in Baltimore.

**Working rules:** Commit directly to `main`, execute one phase cleanly before starting the next, keep prose neutral and plain-language (about an 8th-grade reading level), preserve permanent URLs, and avoid adding columns, files, or dependencies nothing uses.

---

## Completed Foundation

- **Ballot Archive (2022, 2024 & 2026):** 28 ballot measures with plain-language summaries, verbatim official wording, pro/con arguments, certified results, shareable URL-synced filters, sort controls, and live bond-dollar totals (`$690M` across 12 bonds).
- **Baltimore City Charter:** All 11 articles (314 sections) with global section-level search (`charter-index.json`), in-article section filters, bidirectional Charter ↔ Ballot cross-links (`data/charter_links.csv`), and lazy inline text previews on measure pages.
- **Civic Glossary:** 72 plain-language terms (`glossary.yml`), searchable A–Z directory, plural/acronym auto-linking, and **Appears in** ballot measure backlinks.
- **Five Civic Tools (`tools/`):** Ground Rent Redemption Calculator, "Who Decides This?" Charter Navigator, Citizen Petition Threshold Calculator, "Passed vs. Funded" Bond & Post-Vote Tracker, and Bond & Household Tax-Impact Explorer, organized under **Reference** and **Tools** navbar dropdowns.
- **Reader & research ergonomics:** One-click `#` copy-link buttons, quiet **Cite this page** drawer (Plain / Chicago / APA), `/` keyboard search shortcut, browser-only **Meeting Handout Builder** (`localStorage` + standalone print packet), and selective offline PWA (`manifest.webmanifest` + `sw.js`).
- **Governance & quality gates:** Dual MIT + CC BY 4.0 `LICENSE`, `CITATION.cff`, custom `404.qmd`, `images/favicon.svg`, self-hosted variable `.woff2` fonts, `privacy.qmd` browser-storage disclosure, zero-dependency Node unit tests (`scripts/test_calculators.js`), and SHA-pinned GitHub Actions with `check.R`, `test_publication.R`, `check_site.R`, 16-URL axe WCAG 2.1 AA checks (`.pa11yci.json`), and weekly `lychee` link checks.

---

## Phase 1 — Launch & Permanent Identity

Low-effort polish to lock in permanent URLs and make dense Charter pages more approachable before sharing the site widely.

- [x] **Publish current foundation:** Renamed the GitHub repository to `marblestoops`, pushed to `main`, and verified `publish.yml` passes all R checks, Node unit tests, Quarto render, `check_site.R`, and 16-URL axe WCAG 2.1 AA checks in CI.
- [ ] **Canonical custom domain:** Decide between `marblestoop.com` and `marblestoops.com` (and redirect the other if both are owned), add a root `CNAME`, and align `website.site-url`, `CITATION.cff`, and `corrections_email` so permanent URLs never have to move twice.
- [ ] **Plain-language "How to read this article" intros:** Add a 3–4 sentence plain-language orientation block in `data/charter.csv` rendered at the top of each City Charter article, starting with the five articles most central to community development politics:
  - Article II (General Powers)
  - Article IV (Mayor)
  - Article VI (Board of Estimates)
  - Article VII (Executive Departments)
  - Article VIII (Franchises)
  - Remaining articles (I, III, V, IX, X, XI)

---

## Phase 2 — Longitudinal Ballot Archive & Charter History (2016–2022)

Expand the Ballot Archive from a two-cycle snapshot into a multi-cycle longitudinal dataset using the existing 18-column schema and page builders.

- [x] **Backfill 2022 general election:** Entered all 11 certified 2022 measures, verbatim official wording (`_ballot_text/2022/`), sources (`data/sources.csv`), and Charter links (`data/charter_links.csv`).
- [ ] **Backfill 2020 general election:** Enter certified measures, verbatim official wording (`_ballot_text/`), sources (`data/sources.csv`), and Charter links (`data/charter_links.csv`).
- [ ] **Backfill 2018 and 2016 general elections:** Complete a full decade of Baltimore ballot measures (2016–2026) to track recurring bond authorizations, Charter reforms, and citizen petitions over time.
- [ ] **Charter amendment timeline:** Upgrade the `Related ballot measures` block in `scripts/build_charter.R` into a chronological per-section **"Amended by / Ballot history"** timeline, optionally surfacing historical amendment notes already present in `data/charter.xml` `<annotations>`.

---

## Phase 3 — Spatial Evidence (Precinct-Level Results & Maps)

Turn citywide vote bars into neighborhood-level geographic evidence for both residents and the book.

- [ ] **Stage precinct-level election returns:** Download Maryland State Board of Elections precinct CSVs into `data/raw/` and write a reproducible local prep script (`scripts/prep_precinct_results.R`) registered in `data/datasets.csv` and `data/sources.csv`.
- [ ] **Static editorial maps:** Generate crisp, print-friendly `ggplot2` choropleth maps (using `R/theme.R` patina teal and brick tokens) for key housing, bond, and citizen-petition measures. Run heavy geospatial joins (`sf`) locally in prep scripts so GitHub Actions stays fast and free of GDAL/GEOS build overhead.
- [ ] **Neighborhood turnout & roll-off analysis:** Compare ballot-question participation against top-of-ticket turnout across Baltimore neighborhoods to support Chapter 4 and Chapter 5 analysis.

---

## Phase 4 — Book Chapters in Public (Data-Driven Analysis)

Use the staged dataset pipeline (`data/raw/` → `scripts/prep_<slug>.R` → `data/datasets.csv` → `read_dataset()`) to publish empirical chapters alongside the live reference tools.

- [ ] **"What happened after the vote" dataset:** Pair voter-approved bond authorizations from `data/measures.csv` with Capital Improvement Program (CIP) and city capital spending records to test implementation against authorization.
- [ ] **Draft and publish Chapters 1–5 (`chapters/01.qmd`–`05.qmd`):** Move chapters sequentially from `"In draft"` to `"Published"` in `data/chapters.csv`, enabling search indexing only on published chapters while keeping draft URLs permanently stable.
- [ ] **Cross-link chapters ↔ archive:** Use `measure_link()`, `chapter_measures_table()`, and `charter_href()` so every empirical claim in a chapter links directly to the underlying ballot question, Charter section, and downloadable dataset.

---

## Ongoing Quality Guardrails

- **Automated verification:** Every commit to `main` must pass `scripts/check.R`, `scripts/test_publication.R`, `scripts/test_calculators.js`, `scripts/check_site.R`, and `.pa11yci.json` (16-URL WCAG 2.1 AA) in CI, plus weekly `lychee` external link checks.
- **Zero-bloat client code:** Keep `_extensions/site-assets/site.js` zero-dependency, progressive-enhancement only, and zero-`innerHTML`. Keep `sw.js` selective (Network-First for HTML pages, CSS, and JS; Stale-While-Revalidate with `event.waitUntil()` for static non-HTML assets like `charter-index.json`, datasets, fonts, and images).
- **Editorial discipline:** Never alter verbatim text in `_ballot_text/`, never inject glossary popups into official quotes, and register every external argument link in `data/sources.csv`.

---

## Deferred / Out of Scope for Now

- **Separate one-page PDFs per measure:** Redundant with `@media print` and the browser-only **Meeting Handout Builder**, and adds LaTeX/Typst/headless-Chrome CI maintenance.
- **Spanish edition of key pages:** Valuable in principle, but creates permanent translation debt on every data edit and risks factual drift on legal/ballot wording without a fluent human reviewer or community partner co-maintaining it.
- **Heavy interactive JS map libraries:** Static `ggplot2` maps match the print-first editorial aesthetic, load fast offline, and keep page weight small.
