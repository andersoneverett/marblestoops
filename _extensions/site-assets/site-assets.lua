-- Registers self-hosted fonts and site.js as a Quarto HTML dependency so every page
-- at any directory depth gets clean relative paths without inline <script> tags,
-- and injects minimal JSON-LD structured data into <head>.

local font_files = {
  "fraunces-latin-ext-600-italic.woff2",
  "fraunces-latin-600-italic.woff2",
  "fraunces-latin-ext-600-normal.woff2",
  "fraunces-latin-600-normal.woff2",
  "newsreader-latin-ext-400-italic.woff2",
  "newsreader-latin-400-italic.woff2",
  "newsreader-latin-ext-400-normal.woff2",
  "newsreader-latin-400-normal.woff2",
  "public-sans-latin-ext-500-normal.woff2",
  "public-sans-latin-500-normal.woff2",
  "caveat-latin-ext-600-normal.woff2",
  "caveat-latin-600-normal.woff2",
  "caveat-latin-ext-700-normal.woff2",
  "caveat-latin-700-normal.woff2",
}

local DEFAULT_SITE_URL = "https://andersoneverett.github.io/marblestoops"
local DEFAULT_SITE_DESC = "Baltimore's ballot questions in plain language, a searchable City Charter, and a plain-language civic glossary."

local function json_escape(s)
  s = tostring(s or "")
  s = s:gsub("\\", "\\\\")
  s = s:gsub('"', '\\"')
  s = s:gsub("\b", "\\b")
  s = s:gsub("\f", "\\f")
  s = s:gsub("\n", "\\n")
  s = s:gsub("\r", "\\r")
  s = s:gsub("\t", "\\t")
  s = s:gsub("</", "<\\/")
  return s
end

local function meta_str(val)
  if val == nil then
    return ""
  end
  return pandoc.utils.stringify(val):gsub("^%s+", ""):gsub("%s+$", "")
end

local function page_rel_html()
  local input = quarto and quarto.doc and quarto.doc.input_file or nil
  local proj = quarto and quarto.project and quarto.project.directory or nil
  if not input or not proj or input == "" or proj == "" then
    return nil
  end
  input = input:gsub("\\", "/")
  proj = proj:gsub("\\", "/"):gsub("/$", "")
  local prefix = proj .. "/"
  if input:sub(1, #prefix) ~= prefix then
    return nil
  end
  local rel = input:sub(#prefix + 1)
  rel = rel:gsub("%.qmd$", ".html")
  return rel
end

local function site_base_url(doc)
  if doc.meta and doc.meta.website and doc.meta.website["site-url"] then
    local configured = meta_str(doc.meta.website["site-url"]):gsub("/+$", "")
    if configured ~= "" then
      return configured
    end
  end
  return DEFAULT_SITE_URL
end

local function build_json_ld(doc)
  local title = meta_str(doc.meta.title)
  if title == "" then
    title = "Marble Stoops"
  end
  local desc = meta_str(doc.meta.description)
  if desc == "" then
    desc = DEFAULT_SITE_DESC
  end
  local base_url = site_base_url(doc)
  local rel = page_rel_html()
  local url = base_url .. "/"
  if rel and rel ~= "index.html" then
    local clean_rel = rel:gsub("/index%.html$", "/")
    url = base_url .. "/" .. clean_rel
  end

  local fields = { '"@context":"https://schema.org"' }
  if rel == nil or rel == "index.html" then
    table.insert(fields, '"@type":"WebSite"')
    table.insert(fields, '"name":"Marble Stoops"')
    table.insert(fields, '"url":"' .. json_escape(base_url .. "/") .. '"')
    table.insert(fields, '"description":"' .. json_escape(desc) .. '"')
  elseif rel == "glossary.html" then
    table.insert(fields, '"@type":"DefinedTermSet"')
    table.insert(fields, '"name":"' .. json_escape(title) .. '"')
    table.insert(fields, '"url":"' .. json_escape(url) .. '"')
    table.insert(fields, '"description":"' .. json_escape(desc) .. '"')
  elseif rel:match("^ballots/%d+/question%-") or rel:match("^charter/article%-") or rel:match("^chapters/") then
    table.insert(fields, '"@type":"Article"')
    table.insert(fields, '"headline":"' .. json_escape(title) .. '"')
    table.insert(fields, '"url":"' .. json_escape(url) .. '"')
    table.insert(fields, '"description":"' .. json_escape(desc) .. '"')
    table.insert(fields, '"publisher":{"@type":"Organization","name":"Marble Stoops","url":"' .. json_escape(base_url .. "/") .. '"}')
  else
    table.insert(fields, '"@type":"WebPage"')
    table.insert(fields, '"name":"' .. json_escape(title) .. '"')
    table.insert(fields, '"url":"' .. json_escape(url) .. '"')
    table.insert(fields, '"description":"' .. json_escape(desc) .. '"')
  end

  return '<script type="application/ld+json">{' .. table.concat(fields, ",") .. '}</script>'
end

local function page_root_prefix()
  local rel = page_rel_html()
  if not rel or rel == "" then
    return ""
  end
  local depth = 0
  for _ in rel:gmatch("/") do
    depth = depth + 1
  end
  return string.rep("../", depth)
end

function Pandoc(doc)
  if quarto and quarto.doc and quarto.doc.is_format("html") then
    local resources = {}
    for _, fname in ipairs(font_files) do
      table.insert(resources, { name = fname, path = fname })
    end
    quarto.doc.add_html_dependency({
      name = "marblestoops-assets",
      version = "1.0.0",
      scripts = {
        { path = "site.js", attribs = { defer = "true" } },
      },
      stylesheets = { "fonts.css" },
      resources = resources,
    })
    local root_prefix = page_root_prefix()
    quarto.doc.include_text(
      "in-header",
      '<link rel="manifest" href="' .. root_prefix .. 'manifest.webmanifest">\n' ..
      '<meta name="theme-color" content="#14746F">\n' ..
      build_json_ld(doc)
    )
  end
  return doc
end
