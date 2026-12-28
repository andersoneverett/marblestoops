read_utf8_csv <- function(path) {
  read.csv(
    path,
    stringsAsFactors = FALSE,
    colClasses = "character",
    na.strings = NULL,
    check.names = FALSE,
    fileEncoding = "UTF-8"
  )
}
read_data <- function(name) {
  read_utf8_csv(file.path("data", paste0(name, ".csv")))
}
html_escape <- function(x) {
  x <- gsub("&", "&amp;", x, fixed = TRUE)
  x <- gsub("<", "&lt;", x, fixed = TRUE)
  x <- gsub(">", "&gt;", x, fixed = TRUE)
  x <- gsub('"', "&quot;", x, fixed = TRUE)
  gsub("'", "&#39;", x, fixed = TRUE)
}
yaml_escape <- function(x) {
  x <- gsub("[[:cntrl:]]+|\\s+", " ", trimws(x))
  x <- gsub("\\", "\\\\", x, fixed = TRUE)
  gsub('"', '\\"', x, fixed = TRUE)
}
regex_escape <- function(x) gsub("([][{}()+*^$.|\\\\?])", "\\\\\\1", x, perl = TRUE)
slugify <- function(x) gsub("^-+|-+$", "", gsub("[^a-z0-9]+", "-", tolower(x)))
format_votes <- function(x) format(x, big.mark = ",", scientific = FALSE, trim = TRUE)
first_sentence <- function(x) sub("^(.+?[.!?])\\s.*$", "\\1", x, perl = TRUE)
markdown_urls <- function(x) {
  hits <- regmatches(x, gregexpr("\\]\\(https?://[^)[:space:]]+\\)", x))[[1]]
  sub("\\)$", "", sub("^\\]\\(", "", hits))
}
escape_markdown_dollars <- function(x) gsub("(?<!\\\\)\\$", "\\\\$", x, perl = TRUE)

# data/measures.csv: one row per ballot question, and the only place measure facts are entered.
# data/ballots.csv: one row per ballot (a set of questions), with its short narrative.
measure_columns <- c("cycle_id", "letter", "type", "title", "if_approved", "proposer", "arguments_for", "arguments_against", "topics", "keywords", "text_source", "origin_source", "outcome", "status", "for_votes", "against_votes", "results_checked", "result_source")
measure_required <- c("cycle_id", "letter", "type", "title", "if_approved", "proposer", "topics", "keywords", "text_source", "origin_source")
measure_recommended <- c("arguments_for", "arguments_against")
ballot_columns <- c("cycle_id", "year", "election_type", "election_date", "title", "intro", "published")
measure_types <- c("Bond", "Charter Change")
measure_proposers <- c("City Council", "Citizen Petition")
measure_topics <- c("Housing", "Schools", "Neighborhood Development", "Infrastructure", "Budget And Spending", "Government Structure", "Public Utilities", "Families And Children", "Contracting")
dataset_columns <- c("dataset_id", "title", "chapter", "file_path", "source_id", "unit_of_analysis", "snapshot_date", "status", "notes")
dataset_required <- c("dataset_id", "title", "chapter", "file_path", "source_id", "unit_of_analysis", "snapshot_date", "status")
dataset_statuses <- c("active", "planned", "archived")
chapter_columns <- c("number", "slug", "title", "era", "status", "summary", "path")
chapter_statuses <- c("In draft", "Published")
charter_link_columns <- c("cycle_id", "letter", "article", "section", "note")

read_measures <- function(cycle_id = NULL) {
  m <- read_data("measures")
  if (!is.null(cycle_id)) m <- m[m$cycle_id == cycle_id, , drop = FALSE]
  m$text_path <- file.path("_ballot_text", m$cycle_id, paste0("baltimore-", tolower(m$letter), ".qmd"))
  m[order(m$letter), , drop = FALSE]
}

published_ballots <- function() {
  b <- read_data("ballots"); b <- b[b$published == "true", , drop = FALSE]
  b[order(b$election_date, decreasing = TRUE), , drop = FALSE]
}

read_chapters <- function(path = file.path("data", "chapters.csv")) {
  if (!file.exists(path)) stop("Chapters file not found: ", path)
  ch <- read_utf8_csv(path)
  if (nrow(ch)) {
    ch <- ch[order(suppressWarnings(as.integer(ch$number))), , drop = FALSE]
    rownames(ch) <- NULL
  }
  ch
}

read_charter_links <- function(path = file.path("data", "charter_links.csv")) {
  if (!file.exists(path)) {
    return(data.frame(cycle_id = character(), letter = character(), article = character(), section = character(), note = character(), stringsAsFactors = FALSE))
  }
  read_utf8_csv(path)
}

charter_article_index <- function(charter = read_data("charter")) {
  stats::setNames(seq_len(nrow(charter)), charter$num)
}

charter_href <- function(article, section = "", from = "measure", article_index = charter_article_index()) {
  idx <- unname(article_index[article])
  if (is.na(idx)) stop("Unknown Charter article in charter_links.csv: '", article, "'")
  prefix <- if (identical(from, "measure")) "../../../charter/" else if (identical(from, "charter")) "" else "charter/"
  href <- sprintf("%sarticle-%02d.html", prefix, idx)
  if (nzchar(section)) href <- paste0(href, "#s-", slugify(section))
  href
}

measure_charter_links <- function(m, links = read_charter_links(), article_index = charter_article_index()) {
  if (!nrow(links)) return(invisible(NULL))
  rows <- links[links$cycle_id == m$cycle_id & links$letter == m$letter, , drop = FALSE]
  if (!nrow(rows)) return(invisible(NULL))
  items <- vapply(seq_len(nrow(rows)), function(i) {
    r <- rows[i, ]
    href <- charter_href(r$article, r$section, from = "measure", article_index = article_index)
    label <- if (nzchar(r$section)) sprintf("Article %s, \u00a7 %s", r$article, r$section) else sprintf("Article %s", r$article)
    note_html <- if (nzchar(r$note)) paste0(" — ", html_escape(r$note)) else ""
    preview_html <- if (nzchar(r$section)) {
      sprintf(
        ' <button type="button" class="charter-preview-btn" data-charter-article="%s" data-charter-section="%s" data-index-url="../../../charter/charter-index.json" aria-expanded="false">Preview text</button>',
        html_escape(r$article), html_escape(r$section)
      )
    } else {
      ""
    }
    sprintf('<li><a href="%s">%s</a>%s%s</li>', html_escape(href), html_escape(label), note_html, preview_html)
  }, "")
  cat("\n## Related City Charter sections\n\n")
  raw_html_block(paste0('<div class="charter-related"><ul>', paste(items, collapse = ""), "</ul></div>"))
}

render_chapter_list <- function(chapters = read_chapters()) {
  if (!nrow(chapters)) return(invisible(NULL))
  rows <- vapply(seq_len(nrow(chapters)), function(i) {
    r <- chapters[i, ]
    href <- sub("\\.qmd$", ".html", r$path)
    pill_class <- if (identical(r$status, "Published")) "pill published" else "pill draft"
    sprintf(
      paste0(
        '<li class="chapter-row">',
        '<a class="chapter-link" href="%s">',
        '<span class="big-no" aria-hidden="true">%s</span>',
        '<div class="chapter-body">',
        '<div class="chapter-meta-row"><span class="chapter-era">%s</span><span class="%s">%s</span></div>',
        '<h3 class="chapter-title">%s</h3>',
        '<p class="chapter-summary">%s</p>',
        '</div>',
        '</a>',
        '</li>'
      ),
      html_escape(href),
      html_escape(r$slug),
      html_escape(r$era),
      pill_class,
      html_escape(r$status),
      html_escape(r$title),
      html_escape(r$summary)
    )
  }, "")
  raw_html_block(paste0('<ol class="chapter-list">\n', paste(rows, collapse = "\n"), "\n</ol>"))
}

# Supplemental dataset registry (data/datasets.csv) and loader for processed .csv / .rds datasets.
read_datasets <- function(status = NULL, path = file.path("data", "datasets.csv")) {
  if (!file.exists(path)) stop("Dataset registry not found: ", path)
  d <- read_utf8_csv(path)
  if (!is.null(status)) {
    bad <- setdiff(status, dataset_statuses)
    if (length(bad)) stop("Unknown dataset status: ", paste(bad, collapse = ", "))
    d <- d[d$status %in% status, , drop = FALSE]
  }
  rownames(d) <- NULL
  d
}

read_dataset <- function(dataset_id, registry = NULL, data_dir = "data") {
  d <- if (is.null(registry)) read_datasets() else registry
  row <- d[d$dataset_id == dataset_id, , drop = FALSE]
  if (nrow(row) != 1L) stop("Expected exactly one dataset in data/datasets.csv for dataset_id = '", dataset_id, "'")
  fp <- row$file_path[1]
  if (!nzchar(fp) || !file.exists(fp)) {
    stop("Dataset file not found for '", dataset_id, "': ", fp)
  }
  base_dir <- normalizePath(data_dir, winslash = "/", mustWork = TRUE)
  resolved <- normalizePath(fp, winslash = "/", mustWork = TRUE)
  if (!startsWith(resolved, paste0(base_dir, "/"))) {
    stop("Dataset path escapes allowed data directory for '", dataset_id, "': ", fp)
  }
  ext <- tolower(tools::file_ext(resolved))
  if (identical(ext, "csv")) {
    return(read.csv(resolved, stringsAsFactors = FALSE, check.names = FALSE, fileEncoding = "UTF-8"))
  }
  if (identical(ext, "rds")) {
    return(readRDS(resolved))
  }
  stop("Unsupported dataset format for '", dataset_id, "': ", fp, " (expected .csv or .rds)")
}

glossary_aliases <- list(
  "tax increment financing" = c("TIF", "TIFs"),
  "asset-based community development" = c("ABCD"),
  "payment in lieu of taxes" = c("PILOT", "PILOTs"),
  "board of municipal and zoning appeals" = c("BMZA"),
  "office of the inspector general" = c("OIG"),
  "community land trust" = c("CLT", "CLTs"),
  "vacant building notice" = c("VBN", "VBNs"),
  "capital improvement program" = c("CIP"),
  "highway user revenue" = c("HUR")
)

glossary_plural_forms <- function(term) {
  lc <- tolower(trimws(term))
  if (!nzchar(lc) || grepl("s$", lc)) return(character())
  skip_suffix <- "(ing|ize|use|rule|value|burden|housing|development|maryland|estimates|appeals|general|revenue|roll-off|foreclosure|receivership|domain|confirmation|initiative|control)$"
  if (grepl(skip_suffix, lc, perl = TRUE)) return(character())
  if (grepl("referendum$", lc)) return(c(paste0(term, "s"), sub("um$", "a", term, ignore.case = TRUE)))
  if (grepl("[^aeiou]y$", lc)) return(sub("y$", "ies", term, ignore.case = TRUE))
  if (grepl("(ch|sh|x|z|o)$", lc)) return(paste0(term, "es"))
  paste0(term, "s")
}

glossary_term_pattern <- function(term) {
  ci_forms <- unique(c(term, glossary_plural_forms(term)))
  ci_forms <- ci_forms[order(nchar(ci_forms), decreasing = TRUE)]
  ci_part <- paste0("(?i:", paste(regex_escape(ci_forms), collapse = "|"), ")")
  aliases <- glossary_aliases[[tolower(term)]]
  if (length(aliases)) {
    aliases <- aliases[order(nchar(aliases), decreasing = TRUE)]
    cs_part <- paste0("(?-i:", paste(regex_escape(aliases), collapse = "|"), ")")
    body <- paste0("(?:", ci_part, "|", cs_part, ")")
  } else {
    body <- ci_part
  }
  paste0("(?<![A-Za-z0-9_])", body, "(?![A-Za-z0-9_])")
}

# Reads flat `term: "definition"` entries from glossary.yml (with base-R fallback if yaml pkg is absent).
read_glossary <- function(path = "glossary.yml") {
  if (!file.exists(path)) {
    return(data.frame(term = character(), def = character(), slug = character(), stringsAsFactors = FALSE))
  }
  terms <- character()
  defs <- character()
  if (requireNamespace("yaml", quietly = TRUE)) {
    raw <- yaml::read_yaml(path)
    if (length(raw)) {
      terms <- names(raw)
      defs <- vapply(raw, function(v) paste(as.character(v), collapse = " "), "")
    }
  } else {
    lines <- readLines(path, encoding = "UTF-8", warn = FALSE)
    unquote <- function(s) {
      s <- trimws(s)
      if (nchar(s) >= 2L && startsWith(s, '"') && endsWith(s, '"')) {
        s <- substr(s, 2L, nchar(s) - 1L)
        s <- gsub('\\"', '"', s, fixed = TRUE)
        s <- gsub("\\\\", "\\", s, fixed = TRUE)
      } else if (nchar(s) >= 2L && startsWith(s, "'") && endsWith(s, "'")) {
        s <- substr(s, 2L, nchar(s) - 1L)
        s <- gsub("''", "'", s, fixed = TRUE)
      }
      s
    }
    for (line in lines) {
      clean <- trimws(line)
      if (!nzchar(clean) || startsWith(clean, "#")) next
      pos <- regexpr(":", line, fixed = TRUE)
      if (pos > 1L) {
        terms <- c(terms, unquote(substr(line, 1L, pos - 1L)))
        defs <- c(defs, unquote(substr(line, pos + 1L, nchar(line))))
      }
    }
  }
  df <- data.frame(term = terms, def = defs, slug = slugify(terms), stringsAsFactors = FALSE)
  if (nrow(df)) {
    ord <- order(nchar(df$term), decreasing = TRUE)
    df <- df[ord, , drop = FALSE]
    df$key <- tolower(df$term)
    df$pattern <- vapply(df$term, glossary_term_pattern, "")
    rownames(df) <- NULL
  } else {
    df$key <- character()
    df$pattern <- character()
  }
  attr(df, "glossary_prepared") <- TRUE
  df
}

glossary_button_html <- function(term, display, def) {
  safe_def <- gsub("$", "&#36;", html_escape(def), fixed = TRUE)
  safe_display <- gsub("$", "&#36;", html_escape(display), fixed = TRUE)
  sprintf(
    '<button type="button" class="glossary" aria-expanded="false" data-glossary-term="%s">%s<span class="def" role="note" hidden>%s</span></button>',
    html_escape(term), safe_display, safe_def
  )
}

# Splits text into unprotected prose segments and protected segments (tags, links, headings).
split_protected_segments <- function(text, is_html = FALSE) {
  if (!nzchar(text)) return(list(texts = character(), protected = logical()))
  pattern <- if (is_html) {
    "(?is)<button\\b[^>]*>.*?</button>|<a\\b[^>]*>.*?</a>|<h[1-6]\\b[^>]*>.*?</h[1-6]>|<[^>]+>"
  } else {
    "(?ims)^#{1,6}[^\\n]*$|\\[[^\\]]+\\]\\([^)]+\\)|<button\\b[^>]*>.*?</button>|<a\\b[^>]*>.*?</a>|<[^>]+>"
  }
  m <- gregexpr(pattern, text, perl = TRUE)[[1]]
  if (length(m) == 1L && m[1] == -1L) {
    return(list(texts = text, protected = FALSE))
  }
  lens <- attr(m, "match.length")
  n_max <- 2L * length(m) + 1L
  texts <- character(n_max)
  protected <- logical(n_max)
  k <- 0L
  cursor <- 1L
  for (i in seq_along(m)) {
    start <- m[i]
    end <- start + lens[i] - 1L
    if (start > cursor) {
      k <- k + 1L
      texts[k] <- substr(text, cursor, start - 1L)
      protected[k] <- FALSE
    }
    k <- k + 1L
    texts[k] <- substr(text, start, end)
    protected[k] <- TRUE
    cursor <- end + 1L
  }
  if (cursor <= nchar(text)) {
    k <- k + 1L
    texts[k] <- substr(text, cursor, nchar(text))
    protected[k] <- FALSE
  }
  list(texts = texts[seq_len(k)], protected = protected[seq_len(k)])
}

# Links the first occurrence of each glossary.yml term in prose (outside HTML tags, links, and headings).
link_glossary_terms <- function(text, glossary = NULL, seen = character(), is_html = FALSE) {
  if (!nzchar(text) || is.null(glossary) || !nrow(glossary)) {
    return(list(text = text, seen = seen))
  }
  if (isTRUE(attr(glossary, "glossary_prepared"))) {
    g <- glossary
  } else {
    g <- glossary[order(nchar(glossary$term), decreasing = TRUE), , drop = FALSE]
    g$key <- tolower(g$term)
    g$pattern <- vapply(g$term, glossary_term_pattern, "")
  }
  segs <- split_protected_segments(text, is_html = is_html)
  texts <- segs$texts
  prot <- segs$protected
  for (i in seq_len(nrow(g))) {
    key <- g$key[i]
    if (key %in% seen) next
    pat <- g$pattern[i]
    open_idx <- which(!prot)
    if (!length(open_idx)) break
    for (j in open_idx) {
      seg_txt <- texts[j]
      hit <- regexpr(pat, seg_txt, perl = TRUE)
      if (hit > 0L) {
        len <- attr(hit, "match.length")
        before <- if (hit > 1L) substr(seg_txt, 1L, hit - 1L) else ""
        found <- substr(seg_txt, hit, hit + len - 1L)
        after <- if (hit + len <= nchar(seg_txt)) substr(seg_txt, hit + len, nchar(seg_txt)) else ""
        rep_txt <- c(
          if (nzchar(before)) before,
          glossary_button_html(g$term[i], found, g$def[i]),
          if (nzchar(after)) after
        )
        rep_prot <- c(
          if (nzchar(before)) FALSE,
          TRUE,
          if (nzchar(after)) FALSE
        )
        texts <- append(texts[-j], rep_txt, after = j - 1L)
        prot <- append(prot[-j], rep_prot, after = j - 1L)
        seen <- c(seen, key)
        break
      }
    }
  }
  list(text = paste(texts, collapse = ""), seen = seen)
}

# Preserve every quoted source line, including headings, voting effects, and choices.
# Separate uppercase source headings from the narrative without changing their wording.
official_narrative <- function(path) {
  x <- readLines(path, encoding = "UTF-8", warn = FALSE)
  q <- sub("^> ?", "", x[startsWith(x, ">")])
  q <- unlist(lapply(q, function(line) {
    if (grepl("^[A-Z][A-Z ,&/-]+$", trimws(line))) c(line, "") else line
  }), use.names = FALSE)
  groups <- cumsum(!nzchar(trimws(q)))
  paras <- vapply(split(q, groups), function(p) paste(trimws(p[nzchar(trimws(p))]), collapse = "\n"), "")
  list(paras = unname(paras[nzchar(paras)]))
}

raw_html_block <- function(html) {
  cat("```{=html}\n", html, "\n```\n\n", sep = "")
}

measure_description <- function(m, b) {
  yaml_escape(first_sentence(m$if_approved))
}

measure_tags <- function(m) {
  type_class <- if (m$type == "Bond") "measure-kind-bond" else "measure-kind-charter"
  topics <- trimws(strsplit(m$topics, ";", fixed = TRUE)[[1]])
  topic_items <- paste(vapply(topics, function(topic) sprintf("<li>%s</li>", html_escape(topic)), ""), collapse = "")
  html <- paste0(
    '<div class="measure-meta" role="group" aria-label="Measure type, origin, and topics">',
    sprintf('<span class="measure-kind %s"><span class="visually-hidden">Measure type: </span>%s</span>', type_class, html_escape(m$type)),
    '<ul class="measure-topics" aria-label="Topics">', topic_items, "</ul>",
    sprintf('<p class="measure-origin">Placed on the ballot by: %s</p>', html_escape(m$proposer)),
    "</div>"
  )
  raw_html_block(html)
}

measure_keywords <- function(m) {
  keywords <- trimws(strsplit(m$keywords, ";", fixed = TRUE)[[1]])
  raw_html_block(sprintf('<p class="measure-origin">Also known as: %s</p>', html_escape(paste(keywords, collapse = " \u00b7 "))))
}

# The side with more votes is patina teal; the other side is brick with stripes, so color is never the only cue.
measure_result <- function(m) {
  if (!nzchar(m$outcome)) {
    raw_html_block('<p class="result-pending">Results not yet recorded.</p>')
    return(invisible(NULL))
  }
  has_counts <- nzchar(m$for_votes) && nzchar(m$against_votes)
  f <- if (has_counts) as.numeric(m$for_votes) else NA_real_
  a <- if (has_counts) as.numeric(m$against_votes) else NA_real_
  zero_total <- has_counts && is.finite(f + a) && f + a == 0
  outcome <- if (zero_total) "No votes reported" else m$outcome
  parts <- sprintf(
    '<div class="result-card" data-outcome="%s"><p class="result-label"><strong class="result-outcome">%s</strong><span class="result-status">%s results</span></p>',
    html_escape(outcome), html_escape(outcome), html_escape(m$status)
  )
  if (nzchar(m$results_checked)) {
    parts <- paste0(parts, sprintf(
      '<p class="result-margin">Official return checked <time datetime="%s">%s</time></p>',
      html_escape(m$results_checked), html_escape(m$results_checked)
    ))
  }
  if (has_counts && is.finite(f + a) && f + a > 0) {
    fp <- 100 * f / (f + a); ap <- 100 - fp
    side <- if (f >= a) c("side-win", "side-lose") else c("side-lose", "side-win")
    parts <- paste0(
      parts,
      sprintf('<div class="result-counts"><span class="%s">For <strong>%.1f%%</strong> \u00b7 %s votes</span><span class="%s">Against <strong>%.1f%%</strong> \u00b7 %s votes</span></div>', side[1], fp, format_votes(f), side[2], ap, format_votes(a)),
      sprintf('<div class="vote-bar" role="img" aria-label="For %.1f percent; Against %.1f percent"><span class="%s" style="width:%.8f%%" aria-hidden="true"></span><span class="%s" style="width:%.8f%%" aria-hidden="true"></span></div><p class="result-margin">Margin: %.1f percentage points</p>', fp, ap, side[1], fp, side[2], ap, abs(fp - ap))
    )
  }
  raw_html_block(paste0(parts, "</div>"))
}

measure_question <- function(m) {
  o <- official_narrative(m$text_path)
  cat("\n## The question\n\n")
  if (identical(m$cycle_id, "2026-general") && identical(m$letter, "G")) {
    cat("::: {.source-note}\nSource note: The official source repeats the preceding question's heading, LEGISLATION, BUDGET, AND BOARD OF ESTIMATES. That heading is preserved below; Question G concerns franchises and minor privileges.\n:::\n\n")
  }
  cat("::: {.official-quote}\n\n")
  cat(paste(o$paras, collapse = "\n\n"), "\n\n", sep = "")
  cat(":::\n\n")
}

# Arguments are markdown, so they can carry links; every link must be registered in sources.csv.
measure_arguments <- function(m, glossary = NULL, seen = character()) {
  if (!nzchar(m$arguments_for) && !nzchar(m$arguments_against)) return(invisible(seen))
  arg_for <- m$arguments_for
  arg_against <- m$arguments_against
  if (!is.null(glossary) && nrow(glossary)) {
    res_for <- link_glossary_terms(arg_for, glossary = glossary, seen = seen, is_html = FALSE)
    arg_for <- res_for$text
    seen <- res_for$seen
    res_against <- link_glossary_terms(arg_against, glossary = glossary, seen = seen, is_html = FALSE)
    arg_against <- res_against$text
    seen <- res_against$seen
  }
  col <- function(label, text) if (nzchar(text)) sprintf("::: {.arg}\n**%s**\n\n%s\n\n:::\n\n", label, text) else ""
  cat("\n## Arguments\n\n:::: {.decision-grid}\n\n", col("Argument for", arg_for), col("Argument against", arg_against), "::::\n\n", sep = "")
  invisible(seen)
}

measure_sources <- function(m, s = read_data("sources")) {
  roles <- c(text_source = "Official wording", origin_source = "How it reached the ballot", result_source = "Results")
  items <- character()
  for (col in names(roles)) {
    if (!nzchar(m[[col]])) next
    x <- s[s$source_id == m[[col]], , drop = FALSE]
    if (nrow(x) != 1L) stop("Expected exactly one source in data/sources.csv for ", col, " = '", m[[col]], "'")
    items <- c(items, sprintf('<li>%s: <a href="%s">%s</a>, %s</li>', roles[[col]], html_escape(x$url), html_escape(x$title), html_escape(x$publisher)))
  }
  for (u in unique(c(markdown_urls(m$arguments_for), markdown_urls(m$arguments_against)))) {
    x <- s[s$url == u, , drop = FALSE]
    if (nrow(x) != 1L) stop("Expected exactly one source in data/sources.csv for argument URL '", u, "'")
    items <- c(items, sprintf('<li>Cited in the arguments: <a href="%s">%s</a>, %s</li>', html_escape(x$url), html_escape(x$title), html_escape(x$publisher)))
  }
  cat("\n## Sources\n\n")
  raw_html_block(paste0('<div class="sources-quiet"><ul>', paste(items, collapse = ""), "</ul></div>"))
}

measure_effect_heading <- function(outcome) {
  if (!nzchar(outcome)) return("What it would do")
  if (identical(outcome, "Failed")) return("What it would have done")
  "What it does"
}

parse_bond_dollars <- function(text) {
  out <- rep(NA_real_, length(text))
  for (i in seq_along(text)) {
    m <- regexec("\\$([0-9,]+(?:\\.[0-9]+)?)\\s*(million|billion)?", text[i], ignore.case = TRUE, perl = TRUE)
    hits <- regmatches(text[i], m)[[1]]
    if (length(hits) >= 2L && nzchar(hits[2])) {
      val <- as.numeric(gsub(",", "", hits[2], fixed = TRUE))
      unit <- if (length(hits) >= 3L) tolower(hits[3]) else ""
      mult <- if (identical(unit, "billion")) 1e9 else if (identical(unit, "million")) 1e6 else 1
      out[i] <- val * mult
    }
  }
  out
}

# Filters measures cleanly for chapter tables and charts using the existing 18-column measures.csv schema.
filter_measures <- function(cycle_id = NULL, type = NULL, proposer = NULL, topic = NULL, outcome = NULL, measures = NULL) {
  m <- if (is.null(measures)) read_measures() else measures
  if (!is.null(cycle_id)) {
    m <- m[m$cycle_id %in% cycle_id, , drop = FALSE]
  }
  if (!is.null(type)) {
    bad <- setdiff(type, measure_types)
    if (length(bad)) stop("Unknown measure type: ", paste(bad, collapse = ", "))
    m <- m[m$type %in% type, , drop = FALSE]
  }
  if (!is.null(proposer)) {
    bad <- setdiff(proposer, measure_proposers)
    if (length(bad)) stop("Unknown proposer: ", paste(bad, collapse = ", "))
    m <- m[m$proposer %in% proposer, , drop = FALSE]
  }
  if (!is.null(topic)) {
    bad <- setdiff(topic, measure_topics)
    if (length(bad)) stop("Unknown topic: ", paste(bad, collapse = ", "))
    keep <- vapply(m$topics, function(x) {
      any(trimws(strsplit(x, ";", fixed = TRUE)[[1]]) %in% topic)
    }, logical(1))
    m <- m[keep, , drop = FALSE]
  }
  if (!is.null(outcome)) {
    bad <- setdiff(outcome, c("Passed", "Failed", ""))
    if (length(bad)) stop("Unknown outcome: ", paste(bad, collapse = ", "))
    m <- m[m$outcome %in% outcome, , drop = FALSE]
  }
  if (nrow(m)) {
    m <- m[order(m$cycle_id, m$letter), , drop = FALSE]
    rownames(m) <- NULL
  }
  m
}

# Summarizes measures by cycle_id, type, and proposer for Chapter 4 and Chapter 5 tables/charts.
summarize_measures <- function(measures = read_measures()) {
  empty <- data.frame(
    cycle_id = character(),
    type = character(),
    proposer = character(),
    n_measures = integer(),
    n_passed = integer(),
    n_failed = integer(),
    n_pending = integer(),
    bond_dollars = numeric(),
    bond_millions = numeric(),
    stringsAsFactors = FALSE
  )
  if (!nrow(measures)) return(empty)
  keys <- paste(measures$cycle_id, measures$type, measures$proposer, sep = "\r")
  groups <- split(measures, keys)
  rows <- lapply(groups, function(df) {
    is_bond <- identical(df$type[1], "Bond")
    dollars <- if (is_bond) sum(parse_bond_dollars(df$if_approved), na.rm = TRUE) else NA_real_
    data.frame(
      cycle_id = df$cycle_id[1],
      type = df$type[1],
      proposer = df$proposer[1],
      n_measures = nrow(df),
      n_passed = sum(df$outcome == "Passed"),
      n_failed = sum(df$outcome == "Failed"),
      n_pending = sum(!nzchar(df$outcome)),
      bond_dollars = dollars,
      bond_millions = if (is_bond) dollars / 1e6 else NA_real_,
      stringsAsFactors = FALSE
    )
  })
  out <- do.call(rbind, rows)
  out <- out[order(out$cycle_id, out$type, out$proposer), , drop = FALSE]
  rownames(out) <- NULL
  out
}

# Builds a validated relative Markdown link to a generated measure page (ballots/<year>/question-<letter>/index.qmd).
measure_link <- function(cycle_id, letter, label = NULL, from = "chapters", measures = NULL, ballots = NULL) {
  m <- if (is.null(measures)) read_measures(cycle_id) else measures[measures$cycle_id == cycle_id, , drop = FALSE]
  m <- m[m$letter == letter, , drop = FALSE]
  if (nrow(m) != 1L) stop("Expected exactly one measure for ", cycle_id, " ", letter)
  m <- m[1, ]
  b <- if (is.null(ballots)) read_data("ballots") else ballots
  b <- b[b$cycle_id == cycle_id, , drop = FALSE]
  if (nrow(b) != 1L) stop("Expected exactly one ballot in data/ballots.csv for ", cycle_id)
  b <- b[1, ]

  slug <- paste0("question-", tolower(m$letter))
  href <- if (from %in% c("chapters", "charter")) {
    sprintf("../ballots/%s/%s/index.qmd", b$year, slug)
  } else if (identical(from, "ballots")) {
    sprintf("%s/%s/index.qmd", b$year, slug)
  } else if (identical(from, "measure")) {
    sprintf("../../%s/%s/index.qmd", b$year, slug)
  } else if (from %in% c("root", ".", "")) {
    sprintf("ballots/%s/%s/index.qmd", b$year, slug)
  } else {
    stop("Unsupported `from` context for measure_link(): ", from)
  }
  link_label <- if (is.null(label)) sprintf("%s Question %s: %s", b$year, m$letter, m$title) else label
  sprintf("[%s](%s)", link_label, href)
}

# Renders a Markdown summary table of selected measures for embedding in Chapters 4 and 5.
chapter_measures_table <- function(measures, from = "chapters", ballots = NULL) {
  if (!nrow(measures)) {
    raw_html_block('<p class="result-pending">No matching ballot measures.</p>')
    return(invisible(NULL))
  }
  b <- if (is.null(ballots)) read_data("ballots") else ballots
  esc_cell <- function(x) gsub("|", "\\|", x, fixed = TRUE)
  rows <- vapply(seq_len(nrow(measures)), function(i) {
    r <- measures[i, ]
    bi <- b[b$cycle_id == r$cycle_id, , drop = FALSE]
    if (nrow(bi) != 1L) stop("Expected exactly one ballot in data/ballots.csv for ", r$cycle_id)
    q_link <- measure_link(
      r$cycle_id,
      r$letter,
      label = sprintf("Question %s: %s", r$letter, r$title),
      from = from,
      measures = measures,
      ballots = b
    )
    outcome <- if (nzchar(r$outcome)) r$outcome else "Pending"
    sprintf("| %s | %s | %s | %s | %s |", esc_cell(bi$year[1]), esc_cell(q_link), esc_cell(r$type), esc_cell(r$proposer), esc_cell(outcome))
  }, "")
  cat(
    "| Election | Question | Type | Proposer | Outcome |\n",
    "| :--- | :--- | :--- | :--- | :--- |\n",
    paste(rows, collapse = "\n"),
    "\n\n",
    sep = ""
  )
  invisible(NULL)
}

# One full page for one measure: summary first, official question, arguments, election result, quiet sources.
# Rendered directly into static Markdown/HTML by scripts/build_measures.R at ballots/<year>/question-<letter>/index.qmd.
measure_page <- function(cycle_id, letter, measures = NULL, ballots = NULL, sources = NULL, glossary = NULL, charter_links = NULL) {
  m <- if (is.null(measures)) read_measures(cycle_id) else measures[measures$cycle_id == cycle_id, , drop = FALSE]
  m <- m[m$letter == letter, , drop = FALSE]
  if (nrow(m) != 1L) stop("Expected exactly one measure for ", cycle_id, " ", letter)
  m <- m[1, ]
  b <- if (is.null(ballots)) read_data("ballots") else ballots
  b <- b[b$cycle_id == cycle_id, , drop = FALSE]
  if (nrow(b) != 1L) stop("Expected exactly one ballot in data/ballots.csv for ", cycle_id)
  b <- b[1, ]
  s <- if (is.null(sources)) read_data("sources") else sources
  g <- if (is.null(glossary)) read_glossary() else glossary
  cl <- if (is.null(charter_links)) read_charter_links() else charter_links

  # Measure pages live at ballots/<year>/question-<letter>/index.qmd (two levels below ballots/index.qmd).
  cat(sprintf('[<span aria-hidden="true">\u2190</span> %s](../../index.qmd#ballot-%s)\n\n', b$title, b$year))
  measure_tags(m)
  cat(sprintf("\n## %s\n\n", measure_effect_heading(m$outcome)))
  if_approved_html <- sprintf("<p>%s</p>", html_escape(m$if_approved))
  linked <- link_glossary_terms(if_approved_html, glossary = g, seen = character(), is_html = TRUE)
  raw_html_block(linked$text)
  measure_question(m)
  measure_arguments(m, glossary = g, seen = linked$seen)
  cat("\n## Election result\n\n")
  measure_result(m)
  measure_charter_links(m, links = cl)
  measure_sources(m, s = s)
}

ballot_status <- function(ms) {
  s <- ms$status[nzchar(ms$status)]
  if (!length(s)) return("Results not yet recorded.")
  if (length(s) < nrow(ms)) return("Some results not yet recorded.")
  if (all(s == "Certified")) return("Certified results.")
  if (all(s == "Unofficial")) return("Unofficial results; not yet certified.")
  "Results partly certified."
}

# The Ballot Archive page: filter controls plus each ballot with its status line, narrative, and one card per question.
ballot_archive <- function() {
  b <- published_ballots(); m <- read_measures()
  pub_m <- m[m$cycle_id %in% b$cycle_id, , drop = FALSE]
  all_topics <- sort(unique(unlist(lapply(pub_m$topics, function(t) trimws(strsplit(t, ";", fixed = TRUE)[[1]])))))
  all_topics <- all_topics[nzchar(all_topics)]
  make_options <- function(vals, all_label) {
    opts <- c(sprintf('<option value="">%s</option>', html_escape(all_label)),
              vapply(vals, function(v) sprintf('<option value="%s">%s</option>', html_escape(v), html_escape(v)), ""))
    paste(opts, collapse = "")
  }
  sort_opts <- paste0(
    '<option value="">Election (default)</option>',
    '<option value="margin-asc">Closest margin</option>',
    '<option value="margin-desc">Widest margin</option>',
    '<option value="votes-desc">Most votes cast</option>',
    '<option value="bond-desc">Largest bond amount</option>'
  )
  init_bond_m <- sum(parse_bond_dollars(pub_m$if_approved[pub_m$type == "Bond"]), na.rm = TRUE) / 1e6
  bond_suffix <- if (is.finite(init_bond_m) && init_bond_m > 0) sprintf(" \u00b7 $%sM in bonds", format(round(init_bond_m, 1), trim = TRUE)) else ""
  controls <- paste0(
    '<div class="ballot-controls" role="region" aria-label="Filter and sort ballot questions">',
    '<label class="visually-hidden" for="ballot-filter">Search ballot questions</label>',
    '<input type="search" id="ballot-filter" class="glossary-search" placeholder="Search questions, topics, or keywords (e.g., housing, bond, Board of Estimates)..." autocomplete="off">',
    '<div class="ballot-filter-row">',
    '<label class="ballot-filter-field"><span>Type</span><select id="ballot-type" class="ballot-select">', make_options(measure_types, "All types"), '</select></label>',
    '<label class="ballot-filter-field"><span>Proposer</span><select id="ballot-proposer" class="ballot-select">', make_options(measure_proposers, "All proposers"), '</select></label>',
    '<label class="ballot-filter-field"><span>Topic</span><select id="ballot-topic" class="ballot-select">', make_options(all_topics, "All topics"), '</select></label>',
    '<label class="ballot-filter-field"><span>Outcome</span><select id="ballot-outcome" class="ballot-select">', make_options(c("Passed", "Failed", "Pending"), "All outcomes"), '</select></label>',
    '<label class="ballot-filter-field"><span>Sort</span><select id="ballot-sort" class="ballot-select">', sort_opts, '</select></label>',
    '<button type="button" id="ballot-reset" class="ballot-reset" hidden>Reset filters</button>',
    '</div>',
    sprintf('<p id="ballot-count" class="glossary-count" aria-live="polite">Showing %d of %d questions%s</p>', nrow(pub_m), nrow(pub_m), html_escape(bond_suffix)),
    '<p id="ballot-empty" class="result-pending" hidden>No ballot questions match those filters.</p>',
    '</div>'
  )
  raw_html_block(controls)

  for (i in seq_len(nrow(b))) {
    x <- b[i, ]; ms <- pub_m[pub_m$cycle_id == x$cycle_id, , drop = FALSE]
    cat(sprintf("\n## %s {#ballot-%s .ballot-heading}\n\n", x$title, x$year))
    raw_html_block(sprintf('<p class="result-pending">%s</p>', html_escape(ballot_status(ms))))
    cat(escape_markdown_dollars(x$intro), "\n\n", sep = "")
    cards <- vapply(seq_len(nrow(ms)), function(j) {
      r <- ms[j, ]
      has_counts <- nzchar(r$for_votes) && nzchar(r$against_votes)
      f <- if (has_counts) as.numeric(r$for_votes) else NA_real_
      a <- if (has_counts) as.numeric(r$against_votes) else NA_real_
      total_votes <- if (has_counts && is.finite(f + a) && f + a > 0) f + a else NA_real_
      margin_pts <- if (!is.na(total_votes)) abs(100 * f / total_votes - 100 * a / total_votes) else NA_real_
      bond_val <- if (identical(r$type, "Bond")) parse_bond_dollars(r$if_approved) else 0
      if (is.na(bond_val)) bond_val <- 0
      share_html <- if (!is.na(total_votes)) {
        sprintf('<span class="card-share">%.1f%% For</span>', 100 * f / total_votes)
      } else {
        ""
      }
      outcome_val <- if (nzchar(r$outcome)) r$outcome else "Pending"
      chip_class <- if (identical(r$outcome, "Passed")) "outcome-chip outcome-passed" else if (identical(r$outcome, "Failed")) "outcome-chip outcome-failed" else "outcome-chip"
      chip_html <- if (nzchar(r$outcome)) {
        sprintf('<div class="card-outcome-row"><span class="%s">%s</span>%s</div>', chip_class, html_escape(r$outcome), share_html)
      } else {
        ""
      }
      topics_norm <- paste(trimws(strsplit(r$topics, ";", fixed = TRUE)[[1]]), collapse = "|")
      search_hay <- tolower(paste(x$year, paste("question", r$letter), r$type, r$proposer, r$title, r$if_approved, r$topics, r$keywords, outcome_val))
      sprintf(
        '<a class="charter-card ballot-card" href="%s/question-%s/" data-order="%d" data-margin="%s" data-votes="%s" data-bond="%.0f" data-type="%s" data-proposer="%s" data-outcome="%s" data-topics="%s" data-search="%s"><small>Question %s \u00b7 %s</small><b>%s</b><small>%s</small>%s</a>',
        x$year, tolower(r$letter),
        j,
        if (is.na(margin_pts)) "" else sprintf("%.4f", margin_pts),
        if (is.na(total_votes)) "" else sprintf("%.0f", total_votes),
        bond_val,
        html_escape(r$type), html_escape(r$proposer), html_escape(outcome_val), html_escape(topics_norm), html_escape(search_hay),
        r$letter, html_escape(r$type), html_escape(r$title), html_escape(first_sentence(r$if_approved)), chip_html
      )
    }, "")
    raw_html_block(paste0('<div class="charter-grid ballot-grid">\n', paste(cards, collapse = "\n"), "\n</div>"))
  }
}

# Three color-coded pillar doors for the homepage (zero inline styles, no stat-counting).
render_pillar_doors <- function() {
  pillars <- list(
    list(
      title = "Ballot Archive",
      href = "ballots/index.html",
      cls = "pillar-card pillar-brick",
      desc = "Read what Baltimore's 2024 and 2026 ballot questions actually did, see the arguments on both sides, and check the certified vote."
    ),
    list(
      title = "City Charter",
      href = "charter/index.html",
      cls = "pillar-card pillar-teal",
      desc = "Search Baltimore's governing rules by topic or article—from the Board of Estimates to contracts, parks, and city departments."
    ),
    list(
      title = "Civic Glossary",
      href = "glossary.html",
      cls = "pillar-card pillar-gold",
      desc = "Look up plain-language definitions for ground rent, general obligation bonds, franchises, minor privileges, and other city terms."
    )
  )
  cards <- vapply(seq_along(pillars), function(i) {
    p <- pillars[[i]]
    sprintf(
      paste0(
        '<a class="%s" href="%s">',
        '<h2 class="pillar-title">%s</h2>',
        '<p class="pillar-desc">%s</p>',
        '<span class="pillar-cta" aria-hidden="true">Open \u2192</span>',
        '</a>'
      ),
      p$cls, p$href, html_escape(p$title), html_escape(p$desc)
    )
  }, "")
  raw_html_block(paste0('<div class="pillar-grid">\n', paste(cards, collapse = "\n"), "\n</div>"))
}


# Finds published ballot measures whose summary or arguments mention each glossary term.
glossary_measure_refs <- function(g, measures = read_measures(), ballots = published_ballots()) {
  refs <- vector("list", nrow(g))
  if (!nrow(g) || !nrow(measures) || !nrow(ballots)) return(refs)
  pub_m <- measures[measures$cycle_id %in% ballots$cycle_id, , drop = FALSE]
  if (!nrow(pub_m)) return(refs)
  year_map <- stats::setNames(ballots$year, ballots$cycle_id)
  pub_m$year <- unname(year_map[pub_m$cycle_id])
  pub_m <- pub_m[order(pub_m$year, decreasing = TRUE, pub_m$letter), , drop = FALSE]
  prose <- vapply(seq_len(nrow(pub_m)), function(i) {
    raw <- paste(pub_m$if_approved[i], pub_m$arguments_for[i], pub_m$arguments_against[i], sep = "\n")
    gsub("\\]\\(https?://[^)[:space:]]+\\)", "]", raw, perl = TRUE)
  }, "")
  hrefs <- sprintf("ballots/%s/question-%s/", pub_m$year, tolower(pub_m$letter))
  labels <- sprintf("%s Q. %s", pub_m$year, pub_m$letter)
  titles <- sprintf("%s Question %s: %s", pub_m$year, pub_m$letter, pub_m$title)
  for (k in seq_len(nrow(g))) {
    hits <- which(grepl(g$pattern[k], prose, perl = TRUE))
    if (length(hits)) {
      refs[[k]] <- sprintf(
        '<a href="%s" title="%s">%s</a>',
        html_escape(hrefs[hits]),
        html_escape(titles[hits]),
        html_escape(labels[hits])
      )
    }
  }
  refs
}

# Renders the searchable A-Z Civic Glossary directory for glossary.qmd.
glossary_directory <- function(path = "glossary.yml") {
  g <- read_glossary(path)
  if (!nrow(g)) {
    raw_html_block('<p class="result-pending">No glossary entries found.</p>')
    return(invisible(NULL))
  }
  g <- g[order(tolower(g$term)), , drop = FALSE]
  refs <- glossary_measure_refs(g)
  first_char <- toupper(substr(trimws(g$term), 1L, 1L))
  groups <- ifelse(grepl("^[A-Z]$", first_char), first_char, "0\u20139")
  group_keys <- unique(groups)
  group_ids <- ifelse(group_keys == "0\u20139", "letter-0-9", paste0("letter-", tolower(group_keys)))

  jump_links <- paste(
    vapply(seq_along(group_keys), function(i) {
      sprintf('<a href="#%s">%s</a>', group_ids[i], html_escape(group_keys[i]))
    }, ""),
    collapse = "\n"
  )

  controls <- paste0(
    '<div class="glossary-controls">',
    '<label class="visually-hidden" for="glossary-filter">Filter glossary terms</label>',
    '<input type="search" id="glossary-filter" class="glossary-search" placeholder="Filter terms or definitions (e.g., bond, charter, Board of Estimates)..." autocomplete="off">',
    sprintf('<p id="glossary-count" class="glossary-count" aria-live="polite">Showing %d of %d terms</p>', nrow(g), nrow(g)),
    sprintf('<nav class="glossary-jump" aria-label="Jump to letter">%s</nav>', jump_links),
    "</div>"
  )

  sections <- vapply(seq_along(group_keys), function(i) {
    idx <- which(groups == group_keys[i])
    entries <- vapply(idx, function(k) {
      ref_html <- if (length(refs[[k]])) {
        paste0('<p class="glossary-refs"><span class="glossary-refs-label">Appears in:</span> ', paste(refs[[k]], collapse = " \u00b7 "), "</p>")
      } else {
        ""
      }
      sprintf(
        '<div class="glossary-entry" id="term-%s" data-search="%s"><dt>%s</dt><dd>%s%s</dd></div>',
        html_escape(g$slug[k]),
        html_escape(tolower(paste(g$term[k], g$def[k]))),
        html_escape(g$term[k]),
        html_escape(g$def[k]),
        ref_html
      )
    }, "")
    sprintf(
      '<section class="glossary-group" id="%s"><h2 class="glossary-letter">%s</h2><dl class="glossary-list">%s</dl></section>',
      group_ids[i], html_escape(group_keys[i]), paste(entries, collapse = "\n")
    )
  }, "")

  raw_html_block(paste(controls, paste(sections, collapse = "\n"), sep = "\n"))
}
