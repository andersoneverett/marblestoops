# Post-render URL normalizer: strips trailing `index.html` from internal links,
# canonical/OG tags, sitemap.xml, and search.json so no live URL ends in .html.

clean_html_text <- function(txt) {
  # Relative/root-relative hrefs pointing to index.html (with optional ?query or #hash)
  txt <- gsub('href="index\\.html([?#][^"]*)?"', 'href="./\\1"', txt, perl = TRUE)
  txt <- gsub('href="([^":]*)/index\\.html([?#][^"]*)?"', 'href="\\1/\\2"', txt, perl = TRUE)
  # Canonical / Open Graph URLs ending in /index.html
  txt <- gsub('(<(?:link|meta)[^>]+(?:href|content)="[^"]*)/index\\.html"', '\\1/"', txt, perl = TRUE)
  txt
}

clean_sitemap_text <- function(txt) {
  gsub("/index\\.html</loc>", "/</loc>", txt, perl = TRUE)
}

clean_search_json_text <- function(txt) {
  txt <- gsub('"href":\\s*"index\\.html(#[^"]*)?"', '"href": "./\\1"', txt, perl = TRUE)
  txt <- gsub('"href":\\s*"([^"]*)/index\\.html(#[^"]*)?"', '"href": "\\1/\\2"', txt, perl = TRUE)
  txt
}

clean_urls <- function(root = "docs") {
  root <- normalizePath(root, winslash = "/", mustWork = TRUE)
  pages <- list.files(root, pattern = "\\.html?$", recursive = TRUE, full.names = TRUE, ignore.case = TRUE)
  changed <- 0L
  for (p in pages) {
    orig <- paste(readLines(p, encoding = "UTF-8", warn = FALSE), collapse = "\n")
    updated <- clean_html_text(orig)
    if (!identical(orig, updated)) {
      writeLines(updated, p, useBytes = TRUE)
      changed <- changed + 1L
    }
  }
  sitemap <- file.path(root, "sitemap.xml")
  if (file.exists(sitemap)) {
    orig <- paste(readLines(sitemap, encoding = "UTF-8", warn = FALSE), collapse = "\n")
    updated <- clean_sitemap_text(orig)
    if (!identical(orig, updated)) writeLines(updated, sitemap, useBytes = TRUE)
  }
  search_json <- file.path(root, "search.json")
  if (file.exists(search_json)) {
    orig <- paste(readLines(search_json, encoding = "UTF-8", warn = FALSE), collapse = "\n")
    updated <- clean_search_json_text(orig)
    if (!identical(orig, updated)) writeLines(updated, search_json, useBytes = TRUE)
  }
  message(sprintf("Normalized directory URLs in %d of %d HTML pages (%s).", changed, length(pages), root))
}

self_test <- function() {
  sample_html <- '<a href="index.html">Home</a><a href="./ballots/index.html">Ballots</a><a href="../charter/article-01/index.html#s-3">Art 1</a><a href="https://example.org/foo/index.html">Ext</a>'
  out <- clean_html_text(sample_html)
  stopifnot(
    grepl('href="./"', out, fixed = TRUE),
    grepl('href="./ballots/"', out, fixed = TRUE),
    grepl('href="../charter/article-01/#s-3"', out, fixed = TRUE),
    grepl('href="https://example.org/foo/index.html"', out, fixed = TRUE)
  )
  sample_json <- '[{"href": "index.html"}, {"href": "about/index.html#editorial-standards"}]'
  out_json <- clean_search_json_text(sample_json)
  stopifnot(
    grepl('"href": "./"', out_json, fixed = TRUE),
    grepl('"href": "about/#editorial-standards"', out_json, fixed = TRUE)
  )
  message("clean_urls.R self-tests passed.")
}

args <- commandArgs(trailingOnly = TRUE)
if (identical(args, "--self-test")) {
  self_test()
} else {
  root <- if (length(args)) args[1] else "docs"
  clean_urls(root)
}
