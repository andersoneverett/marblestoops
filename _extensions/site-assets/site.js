document.addEventListener("DOMContentLoaded", function () {
  var yearEl = document.getElementById("bb-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function closeGlossaries(except) {
    document.querySelectorAll("button.glossary.is-open").forEach(function (btn) {
      if (btn !== except) {
        btn.classList.remove("is-open", "align-right", "align-left");
        btn.setAttribute("aria-expanded", "false");
        var def = btn.querySelector(".def");
        if (def) {
          def.hidden = true;
          def.style.transform = "";
        }
      }
    });
  }

  function positionGlossaryDef(btn, def) {
    btn.classList.remove("align-right", "align-left");
    def.style.transform = "";
    var pad = 12;
    var rect = def.getBoundingClientRect();
    if (rect.right > window.innerWidth - pad) {
      btn.classList.add("align-right");
      rect = def.getBoundingClientRect();
    }
    if (rect.left < pad) {
      var shift = Math.ceil(pad - rect.left);
      def.style.transform = "translateX(" + shift + "px)";
    }
  }

  document.addEventListener("click", function (event) {
    var btn = event.target.closest("button.glossary");
    if (!btn) {
      closeGlossaries(null);
      return;
    }
    if (event.target.closest(".def")) return;
    var wasOpen = btn.classList.contains("is-open");
    closeGlossaries(btn);
    var def = btn.querySelector(".def");
    if (wasOpen) {
      btn.classList.remove("is-open", "align-right", "align-left");
      btn.setAttribute("aria-expanded", "false");
      if (def) {
        def.hidden = true;
        def.style.transform = "";
      }
    } else {
      btn.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      if (def) {
        def.hidden = false;
        positionGlossaryDef(btn, def);
      }
    }
  });

  document.addEventListener("focusout", function (event) {
    var btn = event.target.closest && event.target.closest("button.glossary.is-open");
    if (!btn) return;
    var next = event.relatedTarget;
    if (next && btn.contains(next)) return;
    closeGlossaries(null);
  });

  function getPrimarySearchTarget() {
    return (
      document.getElementById("charter-global-search") ||
      document.getElementById("charter-section-filter") ||
      document.getElementById("ballot-filter") ||
      document.getElementById("glossary-filter") ||
      document.getElementById("wd-search") ||
      document.querySelector("#quarto-search button, .aa-DetachedSearchButton")
    );
  }

  var localSearchInput =
    document.getElementById("charter-global-search") ||
    document.getElementById("charter-section-filter") ||
    document.getElementById("ballot-filter") ||
    document.getElementById("glossary-filter") ||
    document.getElementById("wd-search");
  if (localSearchInput && !localSearchInput.title) {
    localSearchInput.title = "Press / to jump to search";
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey) {
      var activeEl = document.activeElement;
      var tag = activeEl && activeEl.tagName ? activeEl.tagName.toLowerCase() : "";
      var editable =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        (activeEl && activeEl.isContentEditable);
      if (!editable) {
        var target = getPrimarySearchTarget();
        if (target) {
          event.preventDefault();
          if (target.tagName && target.tagName.toLowerCase() === "button") {
            target.click();
          } else {
            target.focus();
            if (target.scrollIntoView) {
              target.scrollIntoView({ block: "nearest", behavior: "smooth" });
            }
          }
        }
      }
      return;
    }

    if (event.key === "Escape") {
      var openBtn = document.querySelector("button.glossary.is-open");
      closeGlossaries(null);
      if (openBtn) {
        openBtn.focus();
        return;
      }
      var openCite = document.querySelector(".cite-toggle[aria-expanded='true']");
      if (openCite) {
        var citeDrawer = openCite.parentNode && openCite.parentNode.querySelector(".cite-drawer");
        if (citeDrawer) citeDrawer.hidden = true;
        openCite.setAttribute("aria-expanded", "false");
        openCite.focus();
        return;
      }
      var focused = document.activeElement;
      if (
        focused &&
        (focused.id === "charter-global-search" ||
          focused.id === "charter-section-filter" ||
          focused.id === "ballot-filter" ||
          focused.id === "glossary-filter")
      ) {
        if (focused.value) {
          focused.value = "";
          focused.dispatchEvent(new Event("input", { bubbles: true }));
        } else {
          focused.blur();
        }
      }
    }
  });

  // One-click copy-link buttons for Charter sections (#s-*) and Glossary terms (#term-*)
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = Boolean(document.execCommand && document.execCommand("copy"));
      } catch (e) {
        ok = false;
      }
      document.body.removeChild(ta);
      if (ok) {
        resolve();
      } else {
        reject(new Error("Clipboard copy unavailable"));
      }
    });
  }

  function attachCopyButton(hostEl, targetId, label) {
    if (!hostEl || !targetId || hostEl.querySelector(".copy-anchor")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-anchor";
    btn.textContent = "#";
    btn.setAttribute("aria-label", label);
    btn.title = label;
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      var url = window.location.origin + window.location.pathname + "#" + targetId;
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", "#" + targetId);
      }
      copyText(url)
        .then(function () {
          btn.textContent = "Copied";
          btn.classList.add("is-copied");
          window.setTimeout(function () {
            btn.textContent = "#";
            btn.classList.remove("is-copied");
          }, 1600);
        })
        .catch(function () {});
    });
    hostEl.appendChild(btn);
  }

  document.querySelectorAll('section[id^="s-"]').forEach(function (sec) {
    var heading = sec.querySelector(":scope > h2, :scope > h3");
    if (heading) {
      attachCopyButton(heading, sec.id, "Copy link to this Charter section");
    }
  });

  document.querySelectorAll(".glossary-entry[id]").forEach(function (entry) {
    var dt = entry.querySelector("dt");
    if (dt) {
      attachCopyButton(dt, entry.id, "Copy link to this definition");
    }
  });

  // Shared lazy loader for charter-index.json (used by Charter global search and inline previews)
  var charterIndexCache = {};
  function loadCharterIndex(indexUrl) {
    if (!charterIndexCache[indexUrl]) {
      charterIndexCache[indexUrl] = fetch(indexUrl)
        .then(function (resp) {
          if (!resp.ok) throw new Error("HTTP " + resp.status);
          return resp.json();
        })
        .then(function (rows) {
          return rows.map(function (r) {
            r._head = ("article " + r.a + " " + r.s + " " + r.h + " " + r.an).toLowerCase();
            r._body = (r.t || "").toLowerCase();
            return r;
          });
        });
    }
    return charterIndexCache[indexUrl];
  }

  function appendHighlighted(parent, text, tokens) {
    if (!tokens.length || !text) {
      parent.appendChild(document.createTextNode(text || ""));
      return;
    }
    var escaped = tokens.map(function (t) {
      return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    });
    var re = new RegExp("(" + escaped.join("|") + ")", "gi");
    var parts = text.split(re);
    for (var i = 0; i < parts.length; i += 1) {
      if (!parts[i]) continue;
      if (i % 2 === 1) {
        var mk = document.createElement("mark");
        mk.textContent = parts[i];
        parent.appendChild(mk);
      } else {
        parent.appendChild(document.createTextNode(parts[i]));
      }
    }
  }

  function buildSnippet(text, tokens) {
    if (!text) return "";
    var lc = text.toLowerCase();
    var pos = -1;
    for (var i = 0; i < tokens.length; i += 1) {
      var idx = lc.indexOf(tokens[i]);
      if (idx !== -1 && (pos === -1 || idx < pos)) pos = idx;
    }
    var start = pos > 60 ? pos - 60 : 0;
    var end = Math.min(text.length, start + 210);
    var chunk = text.slice(start, end).trim();
    if (start > 0) chunk = "…" + chunk;
    if (end < text.length) chunk = chunk + "…";
    return chunk;
  }

  // Section-level City Charter search across all 11 articles (charter/index.qmd)
  var charterGlobalInput = document.getElementById("charter-global-search");
  var charterGlobalStatus = document.getElementById("charter-global-status");
  var charterGlobalResults = document.getElementById("charter-global-results");
  if (charterGlobalInput && charterGlobalResults) {
    var indexUrl = charterGlobalInput.getAttribute("data-index-url") || "charter-index.json";
    var defaultStatus = charterGlobalStatus ? charterGlobalStatus.textContent : "";

    function renderGlobalResults(rows, qRaw) {
      var tokens = qRaw
        .toLowerCase()
        .replace(/§/g, " ")
        .split(/\s+/)
        .filter(Boolean);
      if (qRaw.length < 2 || !tokens.length) {
        charterGlobalResults.hidden = true;
        charterGlobalResults.textContent = "";
        if (charterGlobalStatus) charterGlobalStatus.textContent = defaultStatus;
        return;
      }
      var matches = [];
      for (var i = 0; i < rows.length; i += 1) {
        var r = rows[i];
        var ok = true;
        var score = 0;
        for (var j = 0; j < tokens.length; j += 1) {
          var tok = tokens[j];
          var inHead = r._head.indexOf(tok) !== -1;
          var inBody = r._body.indexOf(tok) !== -1;
          if (!inHead && !inBody) {
            ok = false;
            break;
          }
          if (inHead) score += 3;
          if (r.s.toLowerCase() === tok) score += 5;
          if (inBody) score += 1;
        }
        if (ok) matches.push({ row: r, score: score });
      }
      matches.sort(function (a, b) {
        return b.score - a.score;
      });

      charterGlobalResults.textContent = "";
      if (!matches.length) {
        charterGlobalResults.hidden = true;
        if (charterGlobalStatus) {
          charterGlobalStatus.textContent = 'No Charter sections match "' + qRaw + '".';
        }
        return;
      }

      var limit = Math.min(matches.length, 30);
      var frag = document.createDocumentFragment();
      for (var k = 0; k < limit; k += 1) {
        var item = matches[k].row;
        var aEl = document.createElement("a");
        aEl.className = "charter-hit";
        aEl.href = item.u;

        var metaEl = document.createElement("span");
        metaEl.className = "charter-hit-meta";
        metaEl.textContent = item.an;
        aEl.appendChild(metaEl);

        var titleEl = document.createElement("strong");
        titleEl.className = "charter-hit-title";
        appendHighlighted(titleEl, "§ " + item.s + ". " + (item.h || ""), tokens);
        aEl.appendChild(titleEl);

        var snip = buildSnippet(item.t, tokens);
        if (snip) {
          var snipEl = document.createElement("span");
          snipEl.className = "charter-hit-snippet";
          appendHighlighted(snipEl, snip, tokens);
          aEl.appendChild(snipEl);
        }
        frag.appendChild(aEl);
      }
      charterGlobalResults.appendChild(frag);
      charterGlobalResults.hidden = false;
      if (charterGlobalStatus) {
        charterGlobalStatus.textContent =
          matches.length > limit
            ? "Showing top " + limit + " of " + matches.length + " matching sections"
            : "Showing " + matches.length + " matching section" + (matches.length === 1 ? "" : "s");
      }
    }

    charterGlobalInput.addEventListener("focus", function () {
      loadCharterIndex(indexUrl).catch(function () {});
    });

    charterGlobalInput.addEventListener("input", function () {
      var qRaw = charterGlobalInput.value.trim();
      if (qRaw.length < 2) {
        renderGlobalResults([], qRaw);
        return;
      }
      if (charterGlobalStatus) charterGlobalStatus.textContent = "Searching Charter sections…";
      loadCharterIndex(indexUrl)
        .then(function (rows) {
          renderGlobalResults(rows, charterGlobalInput.value.trim());
        })
        .catch(function () {
          if (charterGlobalStatus) {
            charterGlobalStatus.textContent = "Charter search index could not be loaded.";
          }
        });
    });
  }

  // In-article Charter section filter (charter/article-*.qmd)
  var charterInput = document.getElementById("charter-section-filter");
  var charterCount = document.getElementById("charter-section-count");
  if (charterInput) {
    var secNodes = Array.prototype.slice.call(document.querySelectorAll('section[id^="s-"]'));
    var secTotal = secNodes.length;
    var secSearch = secNodes.map(function (sec) {
      return (sec.textContent || "").toLowerCase();
    });
    var parentGroups = Array.prototype.slice.call(
      document.querySelectorAll("section.level2:not([id^='s-'])")
    );

    charterInput.addEventListener("input", function () {
      var q = charterInput.value.trim().toLowerCase();
      var visible = 0;
      secNodes.forEach(function (sec, idx) {
        var show = !q || secSearch[idx].indexOf(q) !== -1;
        sec.hidden = !show;
        if (show) visible += 1;
      });
      parentGroups.forEach(function (grp) {
        var childSecs = grp.querySelectorAll('section[id^="s-"]');
        if (!childSecs.length) return;
        var any = grp.querySelector('section[id^="s-"]:not([hidden])');
        grp.hidden = !any;
      });
      if (charterCount) {
        charterCount.textContent = "Showing " + visible + " of " + secTotal + " sections";
      }
    });
  }

  // Glossary directory filter (glossary.qmd)
  var glossaryInput = document.getElementById("glossary-filter");
  var glossaryCount = document.getElementById("glossary-count");
  if (glossaryInput) {
    var entries = Array.prototype.slice.call(document.querySelectorAll(".glossary-entry"));
    var groups = Array.prototype.slice.call(document.querySelectorAll(".glossary-group"));
    var total = entries.length;
    glossaryInput.addEventListener("input", function () {
      var q = glossaryInput.value.trim().toLowerCase();
      var visible = 0;
      entries.forEach(function (el) {
        var hay = el.getAttribute("data-search") || "";
        var show = !q || hay.indexOf(q) !== -1;
        el.hidden = !show;
        if (show) visible += 1;
      });
      groups.forEach(function (grp) {
        var any = grp.querySelector(".glossary-entry:not([hidden])");
        grp.hidden = !any;
      });
      if (glossaryCount) {
        glossaryCount.textContent = "Showing " + visible + " of " + total + " terms";
      }
    });
  }

  // Inline City Charter section previews on Ballot Measure pages
  document.querySelectorAll(".charter-preview-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var li = btn.closest("li");
      if (!li) return;
      var panel = li.querySelector(".charter-preview-panel");
      var isOpen = btn.getAttribute("aria-expanded") === "true";
      if (panel && isOpen) {
        panel.hidden = true;
        btn.setAttribute("aria-expanded", "false");
        btn.textContent = "Preview text";
        return;
      }
      if (panel) {
        panel.hidden = false;
        btn.setAttribute("aria-expanded", "true");
        btn.textContent = "Hide preview";
        return;
      }

      panel = document.createElement("div");
      panel.className = "charter-preview-panel";
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-label", "Charter section preview");
      var loading = document.createElement("p");
      loading.className = "charter-preview-body";
      loading.textContent = "Loading Charter text…";
      panel.appendChild(loading);
      li.appendChild(panel);
      btn.setAttribute("aria-expanded", "true");
      btn.textContent = "Hide preview";

      var art = btn.getAttribute("data-charter-article") || "";
      var sec = btn.getAttribute("data-charter-section") || "";
      var idxUrl = btn.getAttribute("data-index-url") || "../../../charter/charter-index.json";
      var linkEl = li.querySelector("a[href]");
      var fallbackHref = linkEl ? linkEl.getAttribute("href") : "";

      loadCharterIndex(idxUrl)
        .then(function (rows) {
          var match = null;
          for (var i = 0; i < rows.length; i += 1) {
            if (rows[i].a === art && rows[i].s === sec) {
              match = rows[i];
              break;
            }
          }
          panel.textContent = "";
          if (!match) {
            var miss = document.createElement("p");
            miss.className = "charter-preview-body";
            miss.textContent = "Preview text for Article " + art + ", § " + sec + " is not available.";
            panel.appendChild(miss);
            return;
          }

          var head = document.createElement("p");
          head.className = "charter-preview-head";
          head.textContent = match.an + " · § " + match.s + (match.h ? ". " + match.h : "");
          panel.appendChild(head);

          var bodyText = (match.t || "").trim();
          var truncated = false;
          if (bodyText.length > 750) {
            var cut = bodyText.slice(0, 750);
            var lastSpace = cut.lastIndexOf(" ");
            bodyText = (lastSpace > 500 ? cut.slice(0, lastSpace) : cut).trim() + "…";
            truncated = true;
          }
          var body = document.createElement("p");
          body.className = "charter-preview-body";
          body.textContent = bodyText || "No body text recorded for this section.";
          panel.appendChild(body);

          var moreHref = fallbackHref || ("../../../charter/" + match.u);
          if (moreHref) {
            var more = document.createElement("a");
            more.className = "charter-preview-more";
            more.href = moreHref;
            more.textContent = truncated
              ? "Read full section in City Charter →"
              : "Open in City Charter →";
            panel.appendChild(more);
          }
        })
        .catch(function () {
          panel.textContent = "";
          var err = document.createElement("p");
          err.className = "charter-preview-body";
          err.textContent = "Charter section preview could not be loaded.";
          panel.appendChild(err);
        });
    });
  });

  // Ballot Archive filter & sort with shareable URL query params (ballots/index.qmd)
  var ballotInput = document.getElementById("ballot-filter");
  if (ballotInput) {
    var typeSel = document.getElementById("ballot-type");
    var proposerSel = document.getElementById("ballot-proposer");
    var topicSel = document.getElementById("ballot-topic");
    var outcomeSel = document.getElementById("ballot-outcome");
    var sortSel = document.getElementById("ballot-sort");
    var resetBtn = document.getElementById("ballot-reset");
    var ballotCount = document.getElementById("ballot-count");
    var ballotEmpty = document.getElementById("ballot-empty");
    var cards = Array.prototype.slice.call(document.querySelectorAll(".ballot-card"));
    var grids = Array.prototype.slice.call(document.querySelectorAll(".ballot-grid"));
    var totalCards = cards.length;

    function setSelectIfValid(sel, val) {
      if (!sel || !val) return;
      for (var i = 0; i < sel.options.length; i += 1) {
        if (sel.options[i].value === val) {
          sel.value = val;
          return;
        }
      }
    }

    function parseNumAttr(el, attr) {
      var raw = el.getAttribute(attr);
      if (raw === null || raw === "") return NaN;
      var num = Number(raw);
      return isFinite(num) ? num : NaN;
    }

    function formatBondTotal(dollars) {
      if (!isFinite(dollars) || dollars <= 0) return "";
      var millions = Math.round((dollars / 1e6) * 10) / 10;
      return " · $" + millions + "M in bonds";
    }

    function sortGridCards(grid, sortVal) {
      var items = Array.prototype.slice.call(grid.querySelectorAll(":scope > .ballot-card"));
      if (items.length < 2) return;
      items.sort(function (a, b) {
        var oa = parseNumAttr(a, "data-order") || 0;
        var ob = parseNumAttr(b, "data-order") || 0;
        if (!sortVal) return oa - ob;
        if (sortVal === "margin-asc" || sortVal === "margin-desc") {
          var ma = parseNumAttr(a, "data-margin");
          var mb = parseNumAttr(b, "data-margin");
          var aOk = !isNaN(ma);
          var bOk = !isNaN(mb);
          if (aOk && !bOk) return -1;
          if (!aOk && bOk) return 1;
          if (aOk && bOk && ma !== mb) {
            return sortVal === "margin-asc" ? ma - mb : mb - ma;
          }
          return oa - ob;
        }
        if (sortVal === "votes-desc") {
          var va = parseNumAttr(a, "data-votes");
          var vb = parseNumAttr(b, "data-votes");
          var vaOk = !isNaN(va);
          var vbOk = !isNaN(vb);
          if (vaOk && !vbOk) return -1;
          if (!vaOk && vbOk) return 1;
          if (vaOk && vbOk && va !== vb) return vb - va;
          return oa - ob;
        }
        if (sortVal === "bond-desc") {
          var ba = parseNumAttr(a, "data-bond") || 0;
          var bb = parseNumAttr(b, "data-bond") || 0;
          if (ba !== bb) return bb - ba;
          return oa - ob;
        }
        return oa - ob;
      });
      var frag = document.createDocumentFragment();
      items.forEach(function (el) {
        frag.appendChild(el);
      });
      grid.appendChild(frag);
    }

    function syncBallotUrl(qRaw, typeVal, propVal, topicVal, outVal, sortVal) {
      if (!window.history || !window.history.replaceState || typeof URLSearchParams === "undefined") return;
      var params = new URLSearchParams();
      if (qRaw) params.set("q", qRaw);
      if (typeVal) params.set("type", typeVal);
      if (propVal) params.set("proposer", propVal);
      if (topicVal) params.set("topic", topicVal);
      if (outVal) params.set("outcome", outVal);
      if (sortVal) params.set("sort", sortVal);
      var qs = params.toString();
      var nextUrl = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
      window.history.replaceState(null, "", nextUrl);
    }

    function applyBallotFilters(syncUrl) {
      var qRaw = ballotInput.value.trim();
      var q = qRaw.toLowerCase();
      var typeVal = typeSel ? typeSel.value : "";
      var propVal = proposerSel ? proposerSel.value : "";
      var topicVal = topicSel ? topicSel.value : "";
      var outVal = outcomeSel ? outcomeSel.value : "";
      var sortVal = sortSel ? sortSel.value : "";
      var active = Boolean(q || typeVal || propVal || topicVal || outVal || sortVal);
      var visible = 0;
      var bondDollars = 0;

      cards.forEach(function (card) {
        var hay = card.getAttribute("data-search") || "";
        var topics = (card.getAttribute("data-topics") || "").split("|");
        var show =
          (!q || hay.indexOf(q) !== -1) &&
          (!typeVal || card.getAttribute("data-type") === typeVal) &&
          (!propVal || card.getAttribute("data-proposer") === propVal) &&
          (!topicVal || topics.indexOf(topicVal) !== -1) &&
          (!outVal || card.getAttribute("data-outcome") === outVal);
        card.hidden = !show;
        if (show) {
          visible += 1;
          var bAmt = parseNumAttr(card, "data-bond");
          if (!isNaN(bAmt) && bAmt > 0) bondDollars += bAmt;
        }
      });

      grids.forEach(function (grid) {
        sortGridCards(grid, sortVal);
        var any = grid.querySelector(".ballot-card:not([hidden])");
        var section = grid.closest("section.level2");
        if (section) {
          section.hidden = !any;
        } else {
          grid.hidden = !any;
        }
      });

      if (ballotCount) {
        ballotCount.textContent =
          "Showing " + visible + " of " + totalCards + " questions" + formatBondTotal(bondDollars);
      }
      if (ballotEmpty) {
        ballotEmpty.hidden = visible > 0;
      }
      if (resetBtn) {
        resetBtn.hidden = !active;
      }
      if (syncUrl !== false) {
        syncBallotUrl(qRaw, typeVal, propVal, topicVal, outVal, sortVal);
      }
    }

    if (typeof URLSearchParams !== "undefined" && window.location.search) {
      var initParams = new URLSearchParams(window.location.search);
      if (initParams.get("q")) ballotInput.value = initParams.get("q");
      setSelectIfValid(typeSel, initParams.get("type"));
      setSelectIfValid(proposerSel, initParams.get("proposer"));
      setSelectIfValid(topicSel, initParams.get("topic"));
      setSelectIfValid(outcomeSel, initParams.get("outcome"));
      setSelectIfValid(sortSel, initParams.get("sort"));
      applyBallotFilters(false);
    }

    ballotInput.addEventListener("input", function () {
      applyBallotFilters(true);
    });
    [typeSel, proposerSel, topicSel, outcomeSel, sortSel].forEach(function (sel) {
      if (sel) {
        sel.addEventListener("change", function () {
          applyBallotFilters(true);
        });
      }
    });
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        ballotInput.value = "";
        if (typeSel) typeSel.value = "";
        if (proposerSel) proposerSel.value = "";
        if (topicSel) topicSel.value = "";
        if (outcomeSel) outcomeSel.value = "";
        if (sortSel) sortSel.value = "";
        applyBallotFilters(true);
        ballotInput.focus();
      });
    }
  }

  // Quiet "Cite this page" drawer on reference & chapter pages
  var path = window.location.pathname || "";
  var citeEligible =
    /\/(ballots|charter|chapters|tools)(\/|$)/i.test(path) ||
    /\/glossary(\.html|\/)?$/i.test(path);
  var titleHeader = document.getElementById("title-block-header");
  if (citeEligible && titleHeader && !titleHeader.querySelector(".cite-wrap")) {
    var months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    var now = new Date();
    var accessDate = months[now.getMonth()] + " " + now.getDate() + ", " + now.getFullYear();
    var yearStr = String(now.getFullYear());
    var currentStyle = "plain";

    function getCitationParts() {
      var h1 = titleHeader.querySelector("h1");
      var pageTitle = h1
        ? h1.textContent.trim()
        : (document.title || "Marble Stoops").replace(/\s+[\u2013\u2014-]\s+Marble Stoops$/, "").trim();
      var hash = window.location.hash || "";
      var anchorUrl = window.location.origin + window.location.pathname;
      var fullTitle = pageTitle;
      if (/^#(s|term)-/.test(hash)) {
        var anchorTarget = document.getElementById(hash.slice(1));
        if (anchorTarget) {
          anchorUrl += hash;
          var subEl = anchorTarget.querySelector(":scope > h2, :scope > h3, :scope > dt");
          if (subEl) {
            var clone = subEl.cloneNode(true);
            var btnInClone = clone.querySelector(".copy-anchor");
            if (btnInClone) btnInClone.remove();
            var subText = clone.textContent.trim();
            if (subText) fullTitle = pageTitle + " (" + subText + ")";
          }
        }
      }
      return { title: fullTitle, url: anchorUrl };
    }

    function formatCitation(style) {
      var info = getCitationParts();
      if (style === "chicago") {
        return (
          "Marble Stoops. \"" +
          info.title +
          ".\" Accessed " +
          accessDate +
          ". " +
          info.url +
          "."
        );
      }
      if (style === "apa") {
        return (
          "Marble Stoops. (" +
          yearStr +
          "). " +
          info.title +
          ". Retrieved " +
          accessDate +
          ", from " +
          info.url
        );
      }
      return (
        "\"" +
        info.title +
        ",\" Marble Stoops, accessed " +
        accessDate +
        ", " +
        info.url +
        "."
      );
    }

    var wrap = document.createElement("div");
    wrap.className = "cite-wrap";

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "cite-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Cite this page";

    var drawer = document.createElement("div");
    drawer.className = "cite-drawer";
    drawer.setAttribute("role", "region");
    drawer.setAttribute("aria-label", "Citation formats");
    drawer.hidden = true;

    var tabs = document.createElement("div");
    tabs.className = "cite-tabs";
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "Citation style");

    var output = document.createElement("p");
    output.className = "cite-output";

    var actions = document.createElement("div");
    actions.className = "cite-actions";
    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "cite-copy";
    copyBtn.textContent = "Copy citation";
    actions.appendChild(copyBtn);

    var styleDefs = [
      { id: "plain", label: "Plain" },
      { id: "chicago", label: "Chicago" },
      { id: "apa", label: "APA" }
    ];
    var tabBtns = [];

    function refreshCitation() {
      output.textContent = formatCitation(currentStyle);
      tabBtns.forEach(function (b) {
        var active = b.getAttribute("data-cite-style") === currentStyle;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    styleDefs.forEach(function (def) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "cite-tab";
      b.setAttribute("data-cite-style", def.id);
      b.textContent = def.label;
      b.addEventListener("click", function () {
        currentStyle = def.id;
        refreshCitation();
      });
      tabBtns.push(b);
      tabs.appendChild(b);
    });

    toggle.addEventListener("click", function () {
      var opening = drawer.hidden;
      drawer.hidden = !opening;
      toggle.setAttribute("aria-expanded", opening ? "true" : "false");
      if (opening) refreshCitation();
    });

    copyBtn.addEventListener("click", function () {
      copyText(output.textContent || "")
        .then(function () {
          copyBtn.textContent = "Copied";
          copyBtn.classList.add("is-copied");
          window.setTimeout(function () {
            copyBtn.textContent = "Copy citation";
            copyBtn.classList.remove("is-copied");
          }, 1600);
        })
        .catch(function () {});
    });

    window.addEventListener("hashchange", function () {
      if (!drawer.hidden) refreshCitation();
    });

    drawer.appendChild(tabs);
    drawer.appendChild(output);
    drawer.appendChild(actions);
    wrap.appendChild(toggle);
    wrap.appendChild(drawer);
    titleHeader.appendChild(wrap);
  }

  // Browser-only Reading List / Meeting Handout Builder (localStorage, zero backend)
  var HANDOUT_KEY = "marblestoops_handout_v1";

  function safeHandoutUrl(rawUrl) {
    if (typeof rawUrl !== "string" || !rawUrl.trim()) return "";
    try {
      var parsed = new URL(rawUrl, window.location.origin);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
      if (parsed.origin !== window.location.origin) return "";
      return parsed.href;
    } catch (e) {
      return "";
    }
  }

  function readHandout() {
    try {
      var raw = window.localStorage.getItem(HANDOUT_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (it) {
          return it && typeof it === "object" && typeof it.id === "string" && typeof it.title === "string";
        })
        .map(function (it) {
          var safeUrl = safeHandoutUrl(it.url);
          return {
            id: it.id,
            type: typeof it.type === "string" ? it.type : "Reference",
            title: it.title,
            summary: typeof it.summary === "string" ? it.summary : "",
            url: safeUrl
          };
        })
        .filter(function (it) {
          return Boolean(it.url);
        });
    } catch (e) {
      return [];
    }
  }

  function writeHandout(items) {
    try {
      window.localStorage.setItem(HANDOUT_KEY, JSON.stringify(items));
    } catch (e) {
      // Ignore storage quota or private-browsing errors
    }
  }

  function hasHandoutItem(items, id) {
    for (var i = 0; i < items.length; i += 1) {
      if (items[i].id === id) return true;
    }
    return false;
  }

  function cleanHeadingText(el) {
    if (!el) return "";
    var clone = el.cloneNode(true);
    clone.querySelectorAll(".copy-anchor, .handout-save-inline").forEach(function (n) {
      n.remove();
    });
    return (clone.textContent || "").replace(/\s+/g, " ").trim();
  }

  function truncateSummary(text, maxLen) {
    var clean = (text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= maxLen) return clean;
    var cut = clean.slice(0, maxLen);
    var sp = cut.lastIndexOf(" ");
    return (sp > maxLen - 80 ? cut.slice(0, sp) : cut).trim() + "…";
  }

  var handoutButtons = [];
  var handoutTray = null;
  var handoutPill = null;
  var handoutDrawer = null;
  var handoutList = null;

  function syncHandoutButtons(items) {
    handoutButtons.forEach(function (entry) {
      var saved = hasHandoutItem(items, entry.item.id);
      entry.btn.classList.toggle("is-saved", saved);
      entry.btn.setAttribute("aria-pressed", saved ? "true" : "false");
      if (entry.inline) {
        entry.btn.textContent = saved ? "Saved" : "+";
        entry.btn.title = saved ? "Remove from handout" : "Save to meeting handout";
      } else {
        entry.btn.textContent = saved ? "Saved to handout ✓" : "Save to handout";
      }
    });
  }

  function ensureHandoutTray() {
    if (handoutTray) return;
    handoutTray = document.createElement("div");
    handoutTray.className = "handout-tray";
    handoutTray.hidden = true;

    handoutDrawer = document.createElement("div");
    handoutDrawer.className = "handout-drawer";
    handoutDrawer.setAttribute("role", "region");
    handoutDrawer.setAttribute("aria-label", "Meeting handout reading list");
    handoutDrawer.hidden = true;

    var head = document.createElement("div");
    head.className = "handout-head";
    var title = document.createElement("strong");
    title.textContent = "Meeting handout";
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "handout-close";
    closeBtn.setAttribute("aria-label", "Close meeting handout");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", function () {
      handoutDrawer.hidden = true;
      handoutPill.setAttribute("aria-expanded", "false");
      handoutPill.focus();
    });
    head.appendChild(title);
    head.appendChild(closeBtn);

    handoutList = document.createElement("ul");
    handoutList.className = "handout-list";

    var actions = document.createElement("div");
    actions.className = "handout-actions";

    var printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "handout-btn handout-btn-primary";
    printBtn.textContent = "Print handout";
    printBtn.addEventListener("click", function () {
      var items = readHandout();
      if (!items.length) return;
      var sheet = document.getElementById("handout-print-sheet");
      if (!sheet) {
        sheet = document.createElement("section");
        sheet.id = "handout-print-sheet";
        sheet.className = "handout-print-sheet";
        document.body.appendChild(sheet);
      }
      sheet.textContent = "";
      var h1 = document.createElement("h1");
      h1.textContent = "Marble Stoops — Meeting Handout";
      sheet.appendChild(h1);
      var meta = document.createElement("p");
      meta.className = "handout-print-meta";
      meta.textContent =
        items.length +
        " saved item" +
        (items.length === 1 ? "" : "s") +
        " · Prepared " +
        new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      sheet.appendChild(meta);

      items.forEach(function (it) {
        var art = document.createElement("article");
        art.className = "handout-print-item";
        var kind = document.createElement("p");
        kind.className = "handout-item-type";
        kind.textContent = it.type;
        art.appendChild(kind);
        var h2 = document.createElement("h2");
        h2.textContent = it.title;
        art.appendChild(h2);
        if (it.summary) {
          var p = document.createElement("p");
          p.textContent = it.summary;
          art.appendChild(p);
        }
        var u = document.createElement("p");
        u.className = "handout-print-url";
        u.textContent = it.url;
        art.appendChild(u);
        sheet.appendChild(art);
      });

      document.body.classList.add("is-printing-handout");
      var cleanup = function () {
        document.body.classList.remove("is-printing-handout");
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      window.print();
    });

    var copyListBtn = document.createElement("button");
    copyListBtn.type = "button";
    copyListBtn.className = "handout-btn";
    copyListBtn.textContent = "Copy list";
    copyListBtn.addEventListener("click", function () {
      var items = readHandout();
      if (!items.length) return;
      var lines = ["Marble Stoops — Saved Reading List", ""];
      items.forEach(function (it, idx) {
        lines.push((idx + 1) + ". [" + it.type + "] " + it.title);
        if (it.summary) lines.push("   " + it.summary);
        lines.push("   " + it.url);
        lines.push("");
      });
      copyText(lines.join("\n").trim())
        .then(function () {
          copyListBtn.textContent = "Copied";
          window.setTimeout(function () {
            copyListBtn.textContent = "Copy list";
          }, 1600);
        })
        .catch(function () {});
    });

    var clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "handout-btn handout-btn-quiet";
    clearBtn.textContent = "Clear";
    clearBtn.addEventListener("click", function () {
      writeHandout([]);
      renderHandout();
    });

    actions.appendChild(printBtn);
    actions.appendChild(copyListBtn);
    actions.appendChild(clearBtn);

    handoutDrawer.appendChild(head);
    handoutDrawer.appendChild(handoutList);
    handoutDrawer.appendChild(actions);

    handoutPill = document.createElement("button");
    handoutPill.type = "button";
    handoutPill.className = "handout-pill";
    handoutPill.setAttribute("aria-expanded", "false");
    handoutPill.addEventListener("click", function () {
      var opening = handoutDrawer.hidden;
      handoutDrawer.hidden = !opening;
      handoutPill.setAttribute("aria-expanded", opening ? "true" : "false");
    });

    handoutTray.appendChild(handoutDrawer);
    handoutTray.appendChild(handoutPill);
    document.body.appendChild(handoutTray);
  }

  function renderHandout() {
    var items = readHandout();
    syncHandoutButtons(items);
    if (!items.length) {
      if (handoutTray) {
        handoutTray.hidden = true;
        handoutDrawer.hidden = true;
        handoutPill.setAttribute("aria-expanded", "false");
      }
      return;
    }
    ensureHandoutTray();
    handoutTray.hidden = false;
    handoutPill.textContent = "Handout (" + items.length + ")";
    handoutList.textContent = "";

    items.forEach(function (it) {
      var li = document.createElement("li");
      li.className = "handout-item";

      var top = document.createElement("div");
      top.className = "handout-item-top";
      var badge = document.createElement("span");
      badge.className = "handout-item-type";
      badge.textContent = it.type;
      var rm = document.createElement("button");
      rm.type = "button";
      rm.className = "handout-remove";
      rm.setAttribute("aria-label", "Remove " + it.title + " from handout");
      rm.textContent = "Remove";
      rm.addEventListener("click", function () {
        var next = readHandout().filter(function (x) {
          return x.id !== it.id;
        });
        writeHandout(next);
        renderHandout();
      });
      top.appendChild(badge);
      top.appendChild(rm);

      var link = document.createElement("a");
      link.className = "handout-item-title";
      link.href = it.url;
      link.textContent = it.title;

      li.appendChild(top);
      li.appendChild(link);
      if (it.summary) {
        var sum = document.createElement("p");
        sum.className = "handout-item-summary";
        sum.textContent = it.summary;
        li.appendChild(sum);
      }
      handoutList.appendChild(li);
    });
  }

  function toggleHandoutItem(item) {
    var items = readHandout();
    if (hasHandoutItem(items, item.id)) {
      items = items.filter(function (x) {
        return x.id !== item.id;
      });
    } else {
      items.push(item);
    }
    writeHandout(items);
    renderHandout();
  }

  // 1) Measure pages: "Save to handout" beside "Cite this page"
  if (/\/ballots\/\d+\/question-/i.test(path) && titleHeader) {
    var citeWrap = titleHeader.querySelector(".cite-wrap");
    var mH1 = titleHeader.querySelector("h1");
    var mTitle = mH1 ? mH1.textContent.trim() : document.title;
    var firstEffectP = document.querySelector("main.content h2 + p, main.content section.level2 > p");
    var measureItem = {
      id: "measure:" + window.location.pathname,
      type: "Ballot Measure",
      title: mTitle,
      summary: truncateSummary(firstEffectP ? firstEffectP.textContent : "", 300),
      url: window.location.origin + window.location.pathname
    };
    var saveMeasureBtn = document.createElement("button");
    saveMeasureBtn.type = "button";
    saveMeasureBtn.className = "handout-save";
    saveMeasureBtn.setAttribute("aria-pressed", "false");
    saveMeasureBtn.addEventListener("click", function () {
      toggleHandoutItem(measureItem);
    });
    handoutButtons.push({ btn: saveMeasureBtn, item: measureItem, inline: false });
    if (citeWrap) {
      var citeToggle = citeWrap.querySelector(".cite-toggle");
      if (citeToggle && citeToggle.nextSibling) {
        citeWrap.insertBefore(saveMeasureBtn, citeToggle.nextSibling);
      } else {
        citeWrap.appendChild(saveMeasureBtn);
      }
    } else {
      titleHeader.appendChild(saveMeasureBtn);
    }
  }

  // 2) City Charter sections: inline "+" save button next to "#" copy-link
  var pageArtTitle = (function () {
    var h = document.querySelector("#title-block-header h1");
    return h ? h.textContent.trim() : "City Charter";
  })();
  document.querySelectorAll('section[id^="s-"]').forEach(function (sec) {
    var heading = sec.querySelector(":scope > h2, :scope > h3");
    if (!heading || heading.querySelector(".handout-save-inline")) return;
    var secTitle = cleanHeadingText(heading);
    var firstP = sec.querySelector("p");
    var secItem = {
      id: "charter:" + window.location.pathname + "#" + sec.id,
      type: "City Charter",
      title: pageArtTitle + " · " + secTitle,
      summary: truncateSummary(firstP ? firstP.textContent : "", 280),
      url: window.location.origin + window.location.pathname + "#" + sec.id
    };
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "handout-save-inline";
    btn.setAttribute("aria-label", "Save " + secTitle + " to meeting handout");
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      toggleHandoutItem(secItem);
    });
    heading.appendChild(btn);
    handoutButtons.push({ btn: btn, item: secItem, inline: true });
  });

  // 3) Civic Glossary entries: inline "+" save button next to "#" copy-link
  document.querySelectorAll(".glossary-entry[id]").forEach(function (entry) {
    var dt = entry.querySelector("dt");
    var dd = entry.querySelector("dd");
    if (!dt || dt.querySelector(".handout-save-inline")) return;
    var termTitle = cleanHeadingText(dt);
    var defText = "";
    if (dd) {
      var ddClone = dd.cloneNode(true);
      ddClone.querySelectorAll(".glossary-refs").forEach(function (n) {
        n.remove();
      });
      defText = ddClone.textContent || "";
    }
    var termItem = {
      id: "glossary:" + entry.id,
      type: "Civic Glossary",
      title: termTitle,
      summary: truncateSummary(defText, 280),
      url: window.location.origin + window.location.pathname + "#" + entry.id
    };
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "handout-save-inline";
    btn.setAttribute("aria-label", "Save " + termTitle + " to meeting handout");
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      toggleHandoutItem(termItem);
    });
    dt.appendChild(btn);
    handoutButtons.push({ btn: btn, item: termItem, inline: true });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && handoutDrawer && !handoutDrawer.hidden) {
      handoutDrawer.hidden = true;
      handoutPill.setAttribute("aria-expanded", "false");
      handoutPill.focus();
    }
  });

  renderHandout();

  // Ground Rent Redemption Calculator (tools/ground-rent.qmd)
  var grRoot = document.getElementById("ground-rent-calc");
  if (grRoot) {
    var grRentInput = document.getElementById("gr-annual-rent");
    var grEraSel = document.getElementById("gr-era");
    var grPreWrap = document.getElementById("gr-pre1884-wrap");
    var grIrredCheck = document.getElementById("gr-irredeemable");
    var grRegSel = document.getElementById("gr-registered");
    var grUnpaidInput = document.getElementById("gr-unpaid-years");
    var grMethodSel = document.getElementById("gr-method");
    var grPriceEl = document.getElementById("gr-redemption-price");
    var grFormulaEl = document.getElementById("gr-formula-note");
    var grBuyoutEl = document.getElementById("gr-out-buyout");
    var grBackEl = document.getElementById("gr-out-backrent");
    var grFeeEl = document.getElementById("gr-out-fee");
    var grTotalEl = document.getElementById("gr-out-total");
    var grContextEl = document.getElementById("gr-context-note");
    var grAlertEl = document.getElementById("gr-status-callout");
    var grCopyBtn = document.getElementById("gr-copy-btn");
    var grPrintBtn = document.getElementById("gr-print-btn");
    var grPresets = Array.prototype.slice.call(grRoot.querySelectorAll("[data-gr-preset]"));

    var grEraConfig = {
      "1982-2007": { multiplier: 8.33, label: "8.33 statutory multiplier (12% capitalization rate)", eraName: "July 2, 1982 \u2013 January 21, 2007" },
      "1888-1982": { multiplier: 16.66, label: "16.66 statutory multiplier (6% capitalization rate)", eraName: "April 6, 1888 \u2013 July 1, 1982" },
      "1884-1888": { multiplier: 25, label: "25 statutory multiplier (4% capitalization rate)", eraName: "April 8, 1884 \u2013 April 5, 1888" },
      "pre-1884": { multiplier: 16.66, label: "16.66 statutory multiplier (6% cap rate if not renewed)", eraName: "Before April 9, 1884" }
    };

    function formatUsd(amount) {
      if (!isFinite(amount)) return "$0.00";
      return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function getGrState() {
      var rentRaw = parseFloat(grRentInput ? grRentInput.value : "0");
      var rent = isFinite(rentRaw) && rentRaw >= 0 ? Math.min(rentRaw, 50000) : 0;
      var era = grEraSel ? grEraSel.value : "1888-1982";
      var cfg = grEraConfig[era] || grEraConfig["1888-1982"];
      var isPre1884 = era === "pre-1884";
      var isIrredeemable = Boolean(isPre1884 && grIrredCheck && grIrredCheck.checked);
      var reg = grRegSel ? grRegSel.value : "yes";
      var unpaidRaw = parseFloat(grUnpaidInput ? grUnpaidInput.value : "0");
      var unpaidYears = isFinite(unpaidRaw) && unpaidRaw >= 0 ? Math.min(Math.round(unpaidRaw), 30) : 0;
      var method = grMethodSel ? grMethodSel.value : "sdat-regular";
      var fee = method === "sdat-expedited" ? 70 : method === "sdat-regular" ? 20 : 0;
      var cappedYears = reg === "no" ? 0 : Math.min(unpaidYears, 3);
      var backRent = rent * cappedYears;
      var buyout = isIrredeemable ? NaN : Math.round(rent * cfg.multiplier * 100) / 100;
      var total = isIrredeemable ? NaN : buyout + backRent + fee;
      return {
        rent: rent,
        era: era,
        cfg: cfg,
        isPre1884: isPre1884,
        isIrredeemable: isIrredeemable,
        reg: reg,
        unpaidYears: unpaidYears,
        cappedYears: cappedYears,
        backRent: backRent,
        method: method,
        fee: fee,
        buyout: buyout,
        total: total
      };
    }

    function updateGroundRent() {
      var st = getGrState();
      if (grPreWrap) grPreWrap.hidden = !st.isPre1884;

      grPresets.forEach(function (btn) {
        var val = Number(btn.getAttribute("data-gr-preset"));
        var active = Math.abs(st.rent - val) < 0.005;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (st.isIrredeemable) {
        if (grPriceEl) grPriceEl.textContent = "Negotiable";
        if (grFormulaEl) grFormulaEl.textContent = "Preserved irredeemable lease (pre-April 9, 1884 with timely land-record and SDAT renewal)";
        if (grBuyoutEl) grBuyoutEl.textContent = "Negotiable with owner";
        if (grTotalEl) grTotalEl.textContent = "Depends on negotiated price";
      } else {
        if (grPriceEl) grPriceEl.textContent = formatUsd(st.buyout);
        if (grFormulaEl) grFormulaEl.textContent = formatUsd(st.rent) + " \u00d7 " + st.cfg.label;
        if (grBuyoutEl) grBuyoutEl.textContent = formatUsd(st.buyout);
        if (grTotalEl) grTotalEl.textContent = formatUsd(st.total);
      }

      if (grBackEl) {
        if (st.reg === "no" && st.unpaidYears > 0) {
          grBackEl.textContent = "$0.00 (not collectible while unregistered)";
        } else if (st.unpaidYears > 3) {
          grBackEl.textContent = formatUsd(st.backRent) + " (capped at 3 of " + st.unpaidYears + " yrs)";
        } else if (st.cappedYears > 0) {
          grBackEl.textContent = formatUsd(st.backRent) + " (" + st.cappedYears + " yr" + (st.cappedYears === 1 ? "" : "s") + ")";
        } else {
          grBackEl.textContent = "$0.00";
        }
      }
      if (grFeeEl) grFeeEl.textContent = formatUsd(st.fee);

      if (grContextEl) {
        if (st.isIrredeemable) {
          grContextEl.textContent = "Because a timely renewal notice preserved irredeemability, the ground rent holder is not required to sell at a statutory capitalization rate\u2014though they may still agree to a negotiated buyout.";
        } else if (st.rent <= 0) {
          grContextEl.textContent = "Enter an annual ground rent above $0 to calculate the statutory redemption price and break-even timeline.";
        } else {
          var yrsToBreakEven = (st.buyout / st.rent).toFixed(1);
          var thirtyYr = formatUsd(st.rent * 30);
          grContextEl.textContent =
            "Paying " + formatUsd(st.rent) + " a year adds up to " + formatUsd(st.buyout) +
            " in " + yrsToBreakEven + " years\u2014and " + thirtyYr +
            " over 30 years. Redeeming eliminates the annual payment permanently.";
        }
      }

      var alerts = [];
      if (st.isIrredeemable) {
        alerts.push("Pre-1884 irredeemable notice: Confirm the renewal filing in SDAT's Ground Rent Registry and consult a Maryland real estate attorney or title company before negotiating.");
      }
      if (st.reg === "no") {
        alerts.push("Unregistered ground rent: Under Md. Code, Real Property \u00a7 8-707, a holder cannot legally collect ground rent unless the lease is registered with SDAT.");
      } else if (st.reg === "unsure") {
        alerts.push("Check SDAT first: Verify registration in SDAT's Ground Rent Registry before paying any back rent or filing a redemption application.");
      }
      if (st.reg !== "no" && st.unpaidYears > 3) {
        alerts.push("3-year cap applied: You entered " + st.unpaidYears + " unpaid years, but Maryland law (\u00a7 8-806) limits collectible back ground rent to 3 years.");
      }
      if (grAlertEl) {
        if (alerts.length) {
          grAlertEl.textContent = alerts.join(" ");
          grAlertEl.hidden = false;
        } else {
          grAlertEl.textContent = "";
          grAlertEl.hidden = true;
        }
      }
    }

    grPresets.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (grRentInput) {
          grRentInput.value = btn.getAttribute("data-gr-preset") || "90";
          updateGroundRent();
        }
      });
    });

    [grRentInput, grUnpaidInput].forEach(function (el) {
      if (el) el.addEventListener("input", updateGroundRent);
    });
    [grEraSel, grIrredCheck, grRegSel, grMethodSel].forEach(function (el) {
      if (el) el.addEventListener("change", updateGroundRent);
    });

    if (grCopyBtn) {
      grCopyBtn.addEventListener("click", function () {
        var st = getGrState();
        var lines = [
          "Marble Stoops \u2014 Ground Rent Redemption Estimate",
          "Annual ground rent: " + formatUsd(st.rent),
          "Lease period: " + st.cfg.eraName,
          "Statutory buyout: " + (st.isIrredeemable ? "Negotiable (preserved irredeemable)" : formatUsd(st.buyout)),
          "Collectible back rent: " + (grBackEl ? grBackEl.textContent : formatUsd(st.backRent)),
          "SDAT application fee: " + formatUsd(st.fee),
          "Estimated cash needed (excl. recording fees): " + (st.isIrredeemable ? "Depends on negotiated price" : formatUsd(st.total)),
          "Source: " + window.location.origin + window.location.pathname
        ];
        copyText(lines.join("\n"))
          .then(function () {
            grCopyBtn.textContent = "Copied";
            window.setTimeout(function () {
              grCopyBtn.textContent = "Copy summary";
            }, 1600);
          })
          .catch(function () {});
      });
    }

    if (grPrintBtn) {
      grPrintBtn.addEventListener("click", function () {
        window.print();
      });
    }

    updateGroundRent();
  }

  // "Who Decides This?" Charter Navigator (tools/who-decides.qmd)
  var wdApp = document.getElementById("who-decides-app");
  if (wdApp) {
    var wdSearch = document.getElementById("wd-search");
    var wdPills = Array.prototype.slice.call(wdApp.querySelectorAll("[data-wd-cat].wd-pill"));
    var wdCards = Array.prototype.slice.call(wdApp.querySelectorAll(".wd-card"));
    var wdCount = document.getElementById("wd-count");
    var wdEmpty = document.getElementById("wd-empty");
    var wdReset = document.getElementById("wd-reset");
    var wdActiveCat = "";
    var wdTotal = wdCards.length;

    function applyWdFilter() {
      var q = wdSearch ? wdSearch.value.trim().toLowerCase() : "";
      var tokens = q ? q.split(/\s+/).filter(Boolean) : [];
      var visible = 0;

      wdCards.forEach(function (card) {
        var catOk = !wdActiveCat || card.getAttribute("data-wd-cat") === wdActiveCat;
        var hay = (card.getAttribute("data-wd-search") || "") + " " + (card.textContent || "").toLowerCase();
        var textOk = true;
        for (var i = 0; i < tokens.length; i += 1) {
          if (hay.indexOf(tokens[i]) === -1) {
            textOk = false;
            break;
          }
        }
        var show = catOk && textOk;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (wdCount) {
        wdCount.textContent = "Showing " + visible + " of " + wdTotal + " decision guide" + (wdTotal === 1 ? "" : "s");
      }
      if (wdEmpty) wdEmpty.hidden = visible > 0;
      if (wdReset) wdReset.hidden = !(q || wdActiveCat);
    }

    wdPills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        wdActiveCat = pill.getAttribute("data-wd-cat") || "";
        wdPills.forEach(function (p) {
          var active = p === pill;
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-pressed", active ? "true" : "false");
        });
        applyWdFilter();
      });
    });

    if (wdSearch) {
      wdSearch.addEventListener("input", applyWdFilter);
    }

    if (wdReset) {
      wdReset.addEventListener("click", function () {
        if (wdSearch) wdSearch.value = "";
        wdActiveCat = "";
        wdPills.forEach(function (p) {
          var active = (p.getAttribute("data-wd-cat") || "") === "";
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-pressed", active ? "true" : "false");
        });
        applyWdFilter();
        if (wdSearch) wdSearch.focus();
      });
    }
  }

  // Citizen Petition Threshold Calculator (tools/petition-threshold.qmd)
  var ptRoot = document.getElementById("petition-calc");
  if (ptRoot) {
    var ptElectionSel = document.getElementById("pt-election");
    var ptCustomWrap = document.getElementById("pt-custom-wrap");
    var ptCustomDate = document.getElementById("pt-custom-date");
    var ptValidityInput = document.getElementById("pt-validity");
    var ptWeeksInput = document.getElementById("pt-weeks");
    var ptVolInput = document.getElementById("pt-volunteers");
    var ptRawEl = document.getElementById("pt-raw-target");
    var ptFormulaEl = document.getElementById("pt-formula-note");
    var ptBufferEl = document.getElementById("pt-out-buffer");
    var ptWeeklyEl = document.getElementById("pt-out-weekly");
    var ptPerVolEl = document.getElementById("pt-out-per-vol");
    var ptDateStart = document.getElementById("pt-date-start");
    var ptDateFile = document.getElementById("pt-date-file");
    var ptDateVerify = document.getElementById("pt-date-verify");
    var ptDateCourt = document.getElementById("pt-date-court");
    var ptDateEffective = document.getElementById("pt-date-effective");
    var ptCopyBtn = document.getElementById("pt-copy-btn");
    var ptPrintBtn = document.getElementById("pt-print-btn");
    var ptPresets = Array.prototype.slice.call(ptRoot.querySelectorAll("[data-pt-preset]"));

    var REQUIRED_VALID = 10000;

    function parseIsoDate(iso) {
      var parts = (iso || "").split("-");
      if (parts.length !== 3) return null;
      var y = parseInt(parts[0], 10);
      var m = parseInt(parts[1], 10) - 1;
      var d = parseInt(parts[2], 10);
      var dt = new Date(Date.UTC(y, m, d));
      return isNaN(dt.getTime()) ? null : dt;
    }

    function addUtcDays(dt, days) {
      var next = new Date(dt.getTime());
      next.setUTCDate(next.getUTCDate() + days);
      return next;
    }

    function adjustBusinessDay(dt) {
      if (!dt) return { date: null, shifted: false };
      var dow = dt.getUTCDay();
      if (dow === 6) return { date: addUtcDays(dt, 2), shifted: true };
      if (dow === 0) return { date: addUtcDays(dt, 1), shifted: true };
      return { date: dt, shifted: false };
    }

    function formatUtcDate(dt) {
      if (!dt) return "\u2014";
      return dt.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC"
      });
    }

    function formatDeadline(res) {
      if (!res || !res.date) return "\u2014";
      return formatUtcDate(res.date) + (res.shifted ? " (next business day)" : "");
    }

    function getPtState() {
      var selVal = ptElectionSel ? ptElectionSel.value : "2028-11-07";
      var isCustom = selVal === "custom";
      var dateStr = isCustom && ptCustomDate ? ptCustomDate.value : selVal;
      var electionDate = parseIsoDate(dateStr) || parseIsoDate("2028-11-07");

      var valRaw = parseFloat(ptValidityInput ? ptValidityInput.value : "65");
      var validityPct = isFinite(valRaw) ? Math.min(Math.max(valRaw, 30), 100) : 65;
      var weeksRaw = parseFloat(ptWeeksInput ? ptWeeksInput.value : "12");
      var weeks = isFinite(weeksRaw) && weeksRaw >= 1 ? Math.min(Math.round(weeksRaw), 52) : 12;
      var volRaw = parseFloat(ptVolInput ? ptVolInput.value : "20");
      var volunteers = isFinite(volRaw) && volRaw >= 1 ? Math.min(Math.round(volRaw), 500) : 20;

      var rawTarget = Math.ceil(REQUIRED_VALID / (validityPct / 100));
      var buffer = Math.max(0, rawTarget - REQUIRED_VALID);
      var perWeek = Math.ceil(rawTarget / weeks);
      var perVol = Math.ceil(perWeek / volunteers);

      var fileDate = adjustBusinessDay(addUtcDays(electionDate, -99));
      var startDate = addUtcDays(fileDate.date, -(weeks * 7));
      var verifyDate = adjustBusinessDay(addUtcDays(fileDate.date, 20));
      var courtDate = adjustBusinessDay(addUtcDays(electionDate, -69));
      var effectiveDate = addUtcDays(electionDate, 30);

      return {
        isCustom: isCustom,
        electionDate: electionDate,
        validityPct: validityPct,
        weeks: weeks,
        volunteers: volunteers,
        rawTarget: rawTarget,
        buffer: buffer,
        perWeek: perWeek,
        perVol: perVol,
        startDate: startDate,
        fileDate: fileDate,
        verifyDate: verifyDate,
        courtDate: courtDate,
        effectiveDate: effectiveDate
      };
    }

    function updatePetitionCalc() {
      var st = getPtState();
      if (ptCustomWrap) ptCustomWrap.hidden = !st.isCustom;

      ptPresets.forEach(function (btn) {
        var val = Number(btn.getAttribute("data-pt-preset"));
        var active = Math.abs(st.validityPct - val) < 0.5;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (ptRawEl) ptRawEl.textContent = st.rawTarget.toLocaleString("en-US");
      if (ptFormulaEl) {
        ptFormulaEl.textContent =
          "10,000 valid required \u00f7 " + Math.round(st.validityPct) + "% expected validity rate";
      }
      if (ptBufferEl) ptBufferEl.textContent = "+" + st.buffer.toLocaleString("en-US");
      if (ptWeeklyEl) {
        ptWeeklyEl.textContent =
          st.perWeek.toLocaleString("en-US") + " / week (" + st.weeks + " wk" + (st.weeks === 1 ? "" : "s") + ")";
      }
      if (ptPerVolEl) {
        ptPerVolEl.textContent =
          st.perVol.toLocaleString("en-US") + " / week (" + st.volunteers + " canvasser" + (st.volunteers === 1 ? "" : "s") + ")";
      }
      if (ptDateStart) ptDateStart.textContent = formatUtcDate(st.startDate);
      if (ptDateFile) ptDateFile.textContent = formatDeadline(st.fileDate);
      if (ptDateVerify) ptDateVerify.textContent = formatDeadline(st.verifyDate);
      if (ptDateCourt) ptDateCourt.textContent = formatDeadline(st.courtDate);
      if (ptDateEffective) ptDateEffective.textContent = formatUtcDate(st.effectiveDate);
    }

    ptPresets.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (ptValidityInput) {
          ptValidityInput.value = btn.getAttribute("data-pt-preset") || "65";
          updatePetitionCalc();
        }
      });
    });

    [ptValidityInput, ptWeeksInput, ptVolInput].forEach(function (el) {
      if (el) el.addEventListener("input", updatePetitionCalc);
    });
    [ptElectionSel, ptCustomDate].forEach(function (el) {
      if (el) el.addEventListener("change", updatePetitionCalc);
    });

    if (ptCopyBtn) {
      ptCopyBtn.addEventListener("click", function () {
        var st = getPtState();
        var lines = [
          "Marble Stoops \u2014 Baltimore Citizen Petition Plan",
          "Target election: " + formatUtcDate(st.electionDate),
          "Constitutional floor: 10,000 valid Baltimore City voter signatures (Md. Const. art. XI-A, \u00a7 5)",
          "Recommended raw target (" + Math.round(st.validityPct) + "% validity): " + st.rawTarget.toLocaleString("en-US") + " (+" + st.buffer.toLocaleString("en-US") + " buffer)",
          "Pace: " + st.perWeek.toLocaleString("en-US") + "/week across " + st.weeks + " weeks (" + st.perVol.toLocaleString("en-US") + "/week per canvasser for " + st.volunteers + " canvassers)",
          "Target start: " + formatUtcDate(st.startDate),
          "Filing deadline (99 days prior, EL \u00a7 7-104(b)): " + formatDeadline(st.fileDate),
          "Board verification (20 days, EL \u00a7 6-210): " + formatDeadline(st.verifyDate),
          "Judicial review cutoff (69 days prior, EL \u00a7 6-210): " + formatDeadline(st.courtDate),
          "Effective if approved (30 days after, art. XI-A \u00a7 5): " + formatUtcDate(st.effectiveDate),
          "Source: " + window.location.origin + window.location.pathname
        ];
        copyText(lines.join("\n"))
          .then(function () {
            ptCopyBtn.textContent = "Copied";
            window.setTimeout(function () {
              ptCopyBtn.textContent = "Copy plan";
            }, 1600);
          })
          .catch(function () {});
      });
    }

    if (ptPrintBtn) {
      ptPrintBtn.addEventListener("click", function () {
        window.print();
      });
    }

    updatePetitionCalc();
  }

  // "Passed vs. Funded" Bond & Post-Vote Tracker (tools/bond-tracker.qmd)
  var btApp = document.getElementById("bond-tracker-app");
  if (btApp) {
    var btTabs = Array.prototype.slice.call(btApp.querySelectorAll("[data-bt-tab]"));
    var btPanels = Array.prototype.slice.call(btApp.querySelectorAll(".bt-panel"));
    function activateBtTab(tab, shouldFocus) {
      var target = tab.getAttribute("data-bt-tab");
      btTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
        t.setAttribute("tabindex", active ? "0" : "-1");
      });
      btPanels.forEach(function (panel) {
        panel.hidden = panel.id !== "bt-panel-" + target;
      });
      if (shouldFocus && tab.focus) tab.focus();
    }
    btTabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        activateBtTab(tab, false);
      });
      tab.addEventListener("keydown", function (event) {
        var nextIdx = -1;
        if (event.key === "ArrowRight") nextIdx = (idx + 1) % btTabs.length;
        else if (event.key === "ArrowLeft") nextIdx = (idx - 1 + btTabs.length) % btTabs.length;
        else if (event.key === "Home") nextIdx = 0;
        else if (event.key === "End") nextIdx = btTabs.length - 1;
        if (nextIdx !== -1) {
          event.preventDefault();
          activateBtTab(btTabs[nextIdx], true);
        }
      });
    });

    var btYearBtns = Array.prototype.slice.call(btApp.querySelectorAll("[data-bt-year-btn]"));
    var btCycleCards = Array.prototype.slice.call(btApp.querySelectorAll(".bt-cycle-card"));
    btYearBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var yr = btn.getAttribute("data-bt-year-btn") || "";
        btYearBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        btCycleCards.forEach(function (card) {
          card.hidden = Boolean(yr && card.getAttribute("data-bt-year") !== yr);
        });
      });
    });
  }

  var btCharter = document.getElementById("bt-charter-status");
  if (btCharter) {
    var btCFilters = Array.prototype.slice.call(btCharter.querySelectorAll("[data-bt-cfilter]"));
    var btCCards = Array.prototype.slice.call(btCharter.querySelectorAll("[data-bt-ccat]"));
    btCFilters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-bt-cfilter") || "";
        btCFilters.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        btCCards.forEach(function (card) {
          card.hidden = Boolean(cat && card.getAttribute("data-bt-ccat") !== cat);
        });
      });
    });
  }

  // Bond & Household Tax-Impact Explorer (tools/tax-impact.qmd)
  var tiRoot = document.getElementById("tax-impact-calc");
  if (tiRoot) {
    var tiValInput = document.getElementById("ti-value");
    var tiOccSel = document.getElementById("ti-occupancy");
    var tiDistSel = document.getElementById("ti-district");
    var tiPkgSel = document.getElementById("ti-bond-pkg");
    var tiCustomWrap = document.getElementById("ti-custom-bond-wrap");
    var tiCustomInput = document.getElementById("ti-custom-bond");
    var tiRateInput = document.getElementById("ti-rate");
    var tiAnnualEl = document.getElementById("ti-annual-tax");
    var tiMonthlyEl = document.getElementById("ti-monthly-note");
    var tiCityEl = document.getElementById("ti-out-city");
    var tiStateEl = document.getElementById("ti-out-state");
    var tiSbdEl = document.getElementById("ti-out-sbd");
    var tiCyfEl = document.getElementById("ti-out-cyf");
    var tiDsEl = document.getElementById("ti-out-ds");
    var tiCentsEl = document.getElementById("ti-out-cents");
    var tiHomeBondEl = document.getElementById("ti-out-home-bond");
    var tiContextEl = document.getElementById("ti-context-note");
    var tiCopyBtn = document.getElementById("ti-copy-btn");
    var tiPrintBtn = document.getElementById("ti-print-btn");
    var tiPresets = Array.prototype.slice.call(tiRoot.querySelectorAll("[data-ti-val]"));

    var TI_STATE_RATE = 0.112;
    var TI_CYF_RATE = 0.03;
    var TI_CITY_NOMINAL = 2.248;
    var TI_CITY_THTC = 2.038;
    var TI_TAXABLE_BASE = 50500000000;
    var TI_TERM_YEARS = 20;

    function fmtMoney(n) {
      if (!isFinite(n)) return "$0.00";
      return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function fmtMillions(dollars) {
      if (!isFinite(dollars) || dollars <= 0) return "$0.0M";
      var m = dollars / 1e6;
      return "$" + m.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "M";
    }

    function getTiState() {
      var valRaw = parseFloat(tiValInput ? tiValInput.value : "200000");
      var assessed = isFinite(valRaw) && valRaw >= 0 ? Math.min(valRaw, 50000000) : 0;
      var occ = tiOccSel ? tiOccSel.value : "owner";
      var cityRate = occ === "owner" ? TI_CITY_THTC : TI_CITY_NOMINAL;
      var sbdRaw = parseFloat(tiDistSel ? tiDistSel.value : "0");
      var sbdRate = isFinite(sbdRaw) && sbdRaw >= 0 ? sbdRaw : 0;
      var combinedRate = cityRate + TI_STATE_RATE + sbdRate;

      var cityTax = assessed * (cityRate / 100);
      var stateTax = assessed * (TI_STATE_RATE / 100);
      var sbdTax = assessed * (sbdRate / 100);
      var cyfSlice = assessed * (TI_CYF_RATE / 100);
      var totalTax = cityTax + stateTax + sbdTax;
      var monthlyTax = totalTax / 12;

      var pkgVal = tiPkgSel ? tiPkgSel.value : "280";
      var isCustom = pkgVal === "custom";
      var bondM = isCustom
        ? parseFloat(tiCustomInput ? tiCustomInput.value : "100")
        : parseFloat(pkgVal);
      if (!isFinite(bondM) || bondM < 0) bondM = 0;
      bondM = Math.min(bondM, 10000);
      var bondPrincipal = bondM * 1e6;

      var ratePctRaw = parseFloat(tiRateInput ? tiRateInput.value : "4.5");
      var ratePct = isFinite(ratePctRaw) ? Math.min(Math.max(ratePctRaw, 0.1), 15) : 4.5;
      var r = ratePct / 100;
      var pow = Math.pow(1 + r, TI_TERM_YEARS);
      var annualDebtService = bondPrincipal > 0 ? bondPrincipal * ((r * pow) / (pow - 1)) : 0;
      var ratePer100 = (annualDebtService / TI_TAXABLE_BASE) * 100;
      var homeAnnualBond = annualDebtService * (assessed / TI_TAXABLE_BASE);
      var homeMonthlyBond = homeAnnualBond / 12;

      return {
        assessed: assessed,
        occ: occ,
        cityRate: cityRate,
        sbdRate: sbdRate,
        combinedRate: combinedRate,
        cityTax: cityTax,
        stateTax: stateTax,
        sbdTax: sbdTax,
        cyfSlice: cyfSlice,
        totalTax: totalTax,
        monthlyTax: monthlyTax,
        isCustom: isCustom,
        bondM: bondM,
        ratePct: ratePct,
        annualDebtService: annualDebtService,
        ratePer100: ratePer100,
        homeAnnualBond: homeAnnualBond,
        homeMonthlyBond: homeMonthlyBond
      };
    }

    function updateTaxImpact() {
      var st = getTiState();
      if (tiCustomWrap) tiCustomWrap.hidden = !st.isCustom;

      tiPresets.forEach(function (btn) {
        var val = Number(btn.getAttribute("data-ti-val"));
        var active = Math.abs(st.assessed - val) < 1;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (tiAnnualEl) tiAnnualEl.textContent = fmtMoney(st.totalTax);
      if (tiMonthlyEl) {
        tiMonthlyEl.textContent =
          fmtMoney(st.monthlyTax) +
          " / month \u00b7 Combined rate: $" +
          st.combinedRate.toFixed(3) +
          " per $100";
      }
      if (tiCityEl) tiCityEl.textContent = fmtMoney(st.cityTax);
      if (tiStateEl) tiStateEl.textContent = fmtMoney(st.stateTax);
      if (tiSbdEl) tiSbdEl.textContent = fmtMoney(st.sbdTax);
      if (tiCyfEl) tiCyfEl.textContent = fmtMoney(st.cyfSlice);
      if (tiDsEl) tiDsEl.textContent = fmtMillions(st.annualDebtService) + " / yr";
      if (tiCentsEl) tiCentsEl.textContent = "$" + st.ratePer100.toFixed(3) + " / $100";
      if (tiHomeBondEl) {
        tiHomeBondEl.textContent =
          fmtMoney(st.homeAnnualBond) + " / yr (" + fmtMoney(st.homeMonthlyBond) + " / mo)";
      }
      if (tiContextEl) {
        tiContextEl.textContent =
          "Approving a $" +
          st.bondM.toLocaleString("en-US") +
          "M bond package does not automatically add " +
          fmtMoney(st.homeAnnualBond) +
          " to your bill\u2014Baltimore normally issues new GO bonds as older bonds retire inside the existing $2.248 City tax rate.";
      }
    }

    tiPresets.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (tiValInput) {
          tiValInput.value = btn.getAttribute("data-ti-val") || "200000";
          updateTaxImpact();
        }
      });
    });

    [tiValInput, tiCustomInput, tiRateInput].forEach(function (el) {
      if (el) el.addEventListener("input", updateTaxImpact);
    });
    [tiOccSel, tiDistSel, tiPkgSel].forEach(function (el) {
      if (el) el.addEventListener("change", updateTaxImpact);
    });

    if (tiCopyBtn) {
      tiCopyBtn.addEventListener("click", function () {
        var st = getTiState();
        var lines = [
          "Marble Stoops \u2014 Baltimore Property Tax & Bond-Impact Estimate",
          "Taxable assessed value: " + fmtMoney(st.assessed),
          "Combined effective rate: $" + st.combinedRate.toFixed(3) + " per $100",
          "Estimated annual property tax: " + fmtMoney(st.totalTax) + " (" + fmtMoney(st.monthlyTax) + " / mo)",
          "  Baltimore City: " + fmtMoney(st.cityTax) + " (includes " + fmtMoney(st.cyfSlice) + " Children & Youth Fund slice)",
          "  Maryland State ($0.112/$100): " + fmtMoney(st.stateTax),
          "  Special district surcharge: " + fmtMoney(st.sbdTax),
          "Illustrative $" + st.bondM + "M bond package (" + st.ratePct + "%, 20-yr): " + fmtMillions(st.annualDebtService) + "/yr citywide",
          "Proportional household share (on implied ~$50.5B assessable-value base): " + fmtMoney(st.homeAnnualBond) + "/yr (" + fmtMoney(st.homeMonthlyBond) + "/mo)",
          "Note: Bond approval does not automatically raise Baltimore's $2.248 tax rate.",
          "Source: " + window.location.origin + window.location.pathname
        ];
        copyText(lines.join("\n"))
          .then(function () {
            tiCopyBtn.textContent = "Copied";
            window.setTimeout(function () {
              tiCopyBtn.textContent = "Copy summary";
            }, 1600);
          })
          .catch(function () {});
      });
    }

    if (tiPrintBtn) {
      tiPrintBtn.addEventListener("click", function () {
        window.print();
      });
    }

    updateTaxImpact();
  }

  // Selective Offline PWA Service Worker registration
  if (
    "serviceWorker" in navigator &&
    (window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  ) {
    var manifestLink = document.querySelector('link[rel="manifest"]');
    if (manifestLink && manifestLink.href) {
      var swUrl = new URL("sw.js", manifestLink.href);
      window.addEventListener("load", function () {
        navigator.serviceWorker.register(swUrl.href).catch(function () {
          // Progressive enhancement: ignore registration failures
        });
      });
    }
  }
});
