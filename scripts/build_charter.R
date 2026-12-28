# Builds the Charter pages (charter/*.qmd) from data/charter.xml. Runs before `quarto render`.
library(xml2)
source("R/publication.R")
glossary <- read_glossary()
charter_links <- read_charter_links()
all_measures <- read_measures()
pub_ballots <- published_ballots()

render_related_measures <- function(rows, heading = "Related ballot measures") {
  if (!nrow(rows)) return("")
  items <- vapply(seq_len(nrow(rows)), function(k) {
    r <- rows[k, ]
    m <- all_measures[all_measures$cycle_id == r$cycle_id & all_measures$letter == r$letter, , drop = FALSE]
    b <- pub_ballots[pub_ballots$cycle_id == r$cycle_id, , drop = FALSE]
    if (nrow(m) != 1L || nrow(b) != 1L) return("")
    href <- sprintf("../../ballots/%s/question-%s/", b$year[1], tolower(m$letter[1]))
    outcome_html <- if (nzchar(m$outcome[1])) {
      cls <- if (identical(m$outcome[1], "Passed")) "outcome-chip outcome-passed" else "outcome-chip outcome-failed"
      sprintf(' <span class="%s">%s</span>', cls, esc(m$outcome[1]))
    } else {
      ""
    }
    note_html <- if (nzchar(r$note)) paste0(" — ", esc(r$note)) else ""
    sprintf('<li><a href="%s">%s Question %s: %s</a>%s%s</li>', href, esc(b$year[1]), esc(m$letter[1]), esc(m$title[1]), outcome_html, note_html)
  }, "")
  items <- items[nzchar(items)]
  if (!length(items)) return("")
  paste0(
    "```{=html}\n<div class=\"charter-related\"><strong>", esc(heading), "</strong><ul>",
    paste(items, collapse = ""),
    "</ul></div>\n```\n"
  )
}

out_dir <- if (length(commandArgs(TRUE))) commandArgs(TRUE)[[1]] else "charter"
CITY <- "https://codes.baltimorecity.gov/us/md/cities/baltimore/charter"

`%||%` <- function(x, y) if (length(x) == 0 || is.na(x) || !nzchar(x)) y else x
slug <- function(s) gsub("^-+|-+$", "", gsub("[^a-z0-9]+", "-", tolower(s)))
esc <- function(s) {
  s <- gsub("&", "&amp;", s, fixed = TRUE)
  s <- gsub("<", "&lt;", s, fixed = TRUE)
  s <- gsub(">", "&gt;", s, fixed = TRUE)
  s <- gsub('"', "&quot;", s, fixed = TRUE)
  gsub("'", "&#39;", s, fixed = TRUE)
}
txt <- function(el, path) {
  n <- xml_find_first(el, path)
  if (inherits(n, "xml_missing")) "" else xml_text(n)
}
kids <- function(el) as.list(xml_children(el))
title_of <- function(n) {
  t <- trimws(paste(txt(n, "./prefix"), txt(n, "./num")))
  h <- txt(n, "./heading")
  if (nzchar(h)) paste0(t, " \u2014 ", h) else t
}
yaml_esc <- function(x) {
  x <- gsub("[[:cntrl:]]+|\\s+", " ", trimws(x))
  x <- gsub("\\", "\\\\", x, fixed = TRUE)
  gsub('"', '\\"', x, fixed = TRUE)
}
front <- function(title, extra = "") {
  paste0('---\ntitle: "', yaml_esc(title), '"\n', extra, "---\n")
}

if (!file.exists("data/charter.xml")) stop("Missing data/charter.xml")
release <- readLines("data/charter-release.txt", warn = FALSE, encoding = "UTF-8")
if (!length(release) || !nzchar(trimws(release[1]))) stop("Missing Charter release identification")
source_note <- function(url, note = "") {
  sprintf("::: {.charter-note}\nSource: [City of Baltimore Law Library](%s), %s. This copy is for reading and searching and is not the official version. %s %s\n:::\n", url, release[1], release[2] %||% "", note)
}
info <- read.csv("data/charter.csv", colClasses = "character", na.strings = "", fileEncoding = "UTF-8")
root <- read_xml("data/charter.xml")
xml_ns_strip(root)
articles <- as.list(xml_find_all(root, "/document/container"))
if (!length(articles)) stop("No articles found in data/charter.xml")
nums <- vapply(articles, txt, "", "./num")

sections <- function(node, trail = character()) {
  acc <- new.env(parent = emptyenv())
  acc$items <- list()
  acc$n <- 0L
  walk <- function(nd, tr) {
    for (n in kids(nd)) {
      nm <- xml_name(n)
      if (nm == "section") {
        acc$n <- acc$n + 1L
        acc$items[[acc$n]] <- list(trail = tr, node = n)
      } else if (nm == "container") {
        walk(n, c(tr, title_of(n)))
      }
    }
  }
  walk(node, trail)
  acc$items
}
article_sections <- lapply(articles, sections)
section_targets <- lapply(article_sections, function(ss) vapply(ss, function(s) slug(txt(s$node, "./num")), ""))

cite_href <- function(path) {
  path <- path %||% ""
  if (!nzchar(trimws(path))) return(NA_character_)
  p <- trimws(strsplit(path, "|", fixed = TRUE)[[1]])
  i <- match(p[1], nums)
  if (is.na(i)) return(NA_character_)
  href <- sprintf("../article-%02d/", i)
  if (length(p) > 1 && nzchar(p[2])) {
    target <- slug(sub("\u00a7", "", p[2], fixed = TRUE))
    if (!nzchar(target) || !target %in% section_targets[[i]]) return(NA_character_)
    href <- paste0(href, "#s-", target)
  }
  href
}

inline <- function(el, cite_map = NULL) {
  parts <- lapply(as.list(xml_contents(el)), function(n) {
    type <- xml_type(n)
    if (type %in% c("text", "cdata")) return(esc(xml_text(n)))
    if (type != "element") return("")
    inner <- inline(n, cite_map = cite_map)
    href <- if (xml_name(n) == "cite") {
      p <- xml_attr(n, "path") %||% ""
      if (!is.null(cite_map) && nzchar(p) && p %in% names(cite_map)) cite_map[[p]] else cite_href(p)
    } else {
      NA_character_
    }
    if (is.na(href)) inner else sprintf('<a href="%s">%s</a>', href, inner)
  })
  paste(unlist(parts), collapse = "")
}

blocks <- function(el, cite_map = NULL) {
  out <- vapply(kids(el), function(n) {
    switch(xml_name(n),
      text = paste0("<p>", inline(n, cite_map = cite_map), "</p>"),
      para = {
        num <- txt(n, "./num")
        hd <- txt(n, "./heading")
        lead <- trimws(paste0(c(if (nzchar(num)) paste0("<strong>", esc(num), "</strong> "), if (nzchar(hd)) esc(hd)), collapse = ""))
        paste0('<div class="charter-para">', if (nzchar(lead)) paste0("<p>", lead, "</p>"), blocks(n, cite_map = cite_map), "</div>")
      },
      annotations = {
        a <- kids(n)
        if (!length(a)) "" else paste0("<p><small>",
          paste(unique(vapply(a, function(x) xml_attr(x, "type") %||% "Note", "")), collapse = ", "), ": ",
          paste(vapply(a, inline, "", cite_map = cite_map), collapse = "; "), "</small></p>")
      },
      prefix = , num = , heading = , meta = "",
      paste0("<p>", inline(n, cite_map = cite_map), "</p>"))
  }, "")
  paste(out[nzchar(out)], collapse = "\n")
}

clean_charter_html <- function(html) {
  html <- gsub("\u00a0", " ", html, fixed = TRUE)
  html <- gsub("\\bSection([0-9])", "Section \\1", html, perl = TRUE)
  html <- gsub("\\bSection(<a\\b)", "Section \\1", html, perl = TRUE)
  html <- gsub("\\{(<a\\b[^>]*>)", "\\1", html, perl = TRUE)
  html <- gsub("\\{([^{}<>]*?)\\}", "\\1", html, perl = TRUE)
  html <- gsub("([A-Za-z0-9.,;\"'\\)])\\}(?=</|\\.|$|\\s)", "\\1", html, perl = TRUE)
  html
}

json_str <- function(s) {
  s <- gsub("\\", "\\\\", s, fixed = TRUE)
  s <- gsub('"', '\\"', s, fixed = TRUE)
  s <- gsub("\r", " ", s, fixed = TRUE)
  s <- gsub("\n", " ", s, fixed = TRUE)
  s <- gsub("\t", " ", s, fixed = TRUE)
  s <- gsub("[[:cntrl:]]+", " ", s)
  paste0('"', s, '"')
}
strip_html_plain <- function(html) {
  s <- gsub("<[^>]+>", " ", html, perl = TRUE)
  s <- gsub("&amp;", "&", s, fixed = TRUE)
  s <- gsub("&lt;", "<", s, fixed = TRUE)
  s <- gsub("&gt;", ">", s, fixed = TRUE)
  s <- gsub("&quot;", '"', s, fixed = TRUE)
  s <- gsub("&#39;", "'", s, fixed = TRUE)
  s <- gsub("&#36;", "$", s, fixed = TRUE)
  trimws(gsub("\\s+", " ", s, perl = TRUE))
}

dir.create(out_dir, showWarnings = FALSE, recursive = TRUE)
unlink(list.files(out_dir, "[.]qmd$", full.names = TRUE))
unlink(Sys.glob(file.path(out_dir, "article-*")), recursive = TRUE)
meta <- 'toc: true\ntoc-title: "In this article"\ntoc-depth: 3\npage-navigation: true\n'
counts <- integer(length(articles))
index_entries <- character(sum(lengths(article_sections)))
ix <- 0L

for (i in seq_along(articles)) {
  a <- articles[[i]]
  secs <- article_sections[[i]]
  counts[i] <- length(secs)
  art_title <- title_of(a)
  note <- info$note[match(nums[i], info$num)] %||% ""
  cites <- unique(xml_attr(xml_find_all(a, ".//cite"), "path"))
  cites <- cites[!is.na(cites) & nzchar(trimws(cites))]
  cite_map <- stats::setNames(vapply(cites, cite_href, NA_character_), cites)
  unresolved <- cites[is.na(cite_map)]
  if (length(unresolved)) {
    note <- paste(note, "Some source cross-references have no matching local target in this release and are preserved as plain text rather than linked. Consult the official source when following those references.")
    message("Unresolved source citations in Article ", nums[i], ": ", paste(unresolved, collapse = ", "))
  }
  art_links <- charter_links[charter_links$article == nums[i] & !nzchar(charter_links$section), , drop = FALSE]
  art_related <- render_related_measures(art_links, heading = "Related ballot measures affecting this article")
  has_filter <- length(secs) >= 12L
  page_parts <- vector("list", 5L + 5L * length(secs))
  pk <- 2L
  page_parts[[1L]] <- front(art_title, meta)
  page_parts[[2L]] <- source_note(paste0(CITY, "/", nums[i]), note)
  if (nzchar(art_related)) {
    pk <- pk + 1L
    page_parts[[pk]] <- art_related
  }
  if (has_filter) {
    pk <- pk + 1L
    page_parts[[pk]] <- sprintf(
      paste0(
        "```{=html}\n",
        '<div class="charter-filter-bar" role="region" aria-label="Filter sections in this article">',
        '<label class="visually-hidden" for="charter-section-filter">Filter sections in this article</label>',
        '<input type="search" id="charter-section-filter" class="glossary-search" placeholder="Filter sections in this article (e.g., budget, water, procurement)..." autocomplete="off">',
        '<p id="charter-section-count" class="glossary-count" aria-live="polite">Showing %d of %d sections</p>',
        "</div>\n```\n"
      ),
      length(secs), length(secs)
    )
  }
  last <- character()
  article_seen <- character()
  for (s in secs) {
    if (length(s$trail) && !identical(s$trail, last)) {
      pk <- pk + 1L
      page_parts[[pk]] <- paste0("\n## ", paste(s$trail, collapse = " / "), "\n")
    }
    last <- s$trail
    num <- txt(s$node, "./num")
    sec_heading <- txt(s$node, "./heading")
    sec_slug <- slug(num)
    if (identical(nums[i], "I") && identical(num, "19") && !"18" %in% section_targets[[i]]) {
      pk <- pk + 1L
      page_parts[[pk]] <- "\n::: {.charter-note}\nNote: Section 18 is omitted in the City of Baltimore Law Library release.\n:::\n"
    }
    level <- if (length(s$trail)) "###" else "##"
    pk <- pk + 1L
    page_parts[[pk]] <- sprintf("\n%s \u00a7 %s. %s {#s-%s}\n", level, num, sec_heading, sec_slug)
    sec_links <- charter_links[charter_links$article == nums[i] & charter_links$section == num, , drop = FALSE]
    sec_related <- render_related_measures(sec_links, heading = "Related ballot measures")
    if (nzchar(sec_related)) {
      pk <- pk + 1L
      page_parts[[pk]] <- sec_related
    }
    sec_html <- clean_charter_html(blocks(s$node, cite_map = cite_map))
    ix <- ix + 1L
    index_entries[ix] <- sprintf(
      '{"a":%s,"an":%s,"s":%s,"h":%s,"u":%s,"t":%s}',
      json_str(nums[i]),
      json_str(art_title),
      json_str(num),
      json_str(sec_heading),
      json_str(sprintf("article-%02d/#s-%s", i, sec_slug)),
      json_str(strip_html_plain(sec_html))
    )
    linked <- link_glossary_terms(sec_html, glossary = glossary, seen = article_seen, is_html = TRUE)
    article_seen <- linked$seen
    pk <- pk + 1L
    page_parts[[pk]] <- paste0("```{=html}\n", linked$text, "\n```\n")
  }
  if (has_filter) {
    pk <- pk + 1L
    page_parts[[pk]] <- "\n```{=html}\n<p class=\"back-to-top\"><a href=\"#title-block-header\">\u2191 Back to top</a></p>\n```\n"
  }
  art_dir <- sprintf("%s/article-%02d", out_dir, i)
  dir.create(art_dir, showWarnings = FALSE, recursive = TRUE)
  writeLines(unlist(page_parts[seq_len(pk)], use.names = FALSE), file.path(art_dir, "index.qmd"), useBytes = TRUE)
}

writeLines(
  c("[", paste(index_entries[seq_len(ix)], collapse = ",\n"), "]"),
  file.path(out_dir, "charter-index.json"),
  useBytes = TRUE
)

cards <- vapply(seq_along(articles), function(i) {
  d <- info$description[match(nums[i], info$num)] %||% ""
  sprintf('<a class="charter-card" href="article-%02d/"><small>Article %s</small><b>%s</b><small>%s</small><small>%d section%s</small></a>',
          i, esc(nums[i]), esc(txt(articles[[i]], "./heading")), esc(d), counts[i], if (counts[i] == 1) "" else "s")
}, "")
search_box <- paste0(
  "```{=html}\n",
  '<div class="charter-search-box" role="region" aria-label="Search all City Charter sections">',
  '<label class="visually-hidden" for="charter-global-search">Search all City Charter sections</label>',
  '<input type="search" id="charter-global-search" class="glossary-search" data-index-url="charter-index.json" placeholder="Search all 11 articles by keyword or section (e.g., lowest bidder, minor privileges, Board of Estimates)..." autocomplete="off">',
  sprintf('<p id="charter-global-status" class="glossary-count" aria-live="polite">Search across all %d Charter sections. Type at least 2 characters.</p>', sum(counts)),
  '<div id="charter-global-results" class="charter-search-results" hidden></div>',
  "</div>\n```\n"
)
landing <- c(
  front("Baltimore City Charter", 'description: "All eleven articles of the Baltimore City Charter in a readable, searchable edition."\npage-navigation: true\n'),
  source_note(CITY),
  "The Charter is Baltimore's governing document, often described as the City's constitution. Search every section below or browse by article.\n",
  search_box,
  "## Browse by article\n",
  paste0('```{=html}\n<div class="charter-grid">\n', paste(cards, collapse = "\n"), "\n</div>\n```\n")
)
writeLines(landing, file.path(out_dir, "index.qmd"), useBytes = TRUE)
cat(sprintf("Wrote %d articles, %d sections, and charter-index.json\n", length(articles), sum(counts)))
