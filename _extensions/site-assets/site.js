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

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      var openBtn = document.querySelector("button.glossary.is-open");
      closeGlossaries(null);
      if (openBtn) openBtn.focus();
    }
  });

  // One-click copy-link buttons for Charter sections (#s-*) and Glossary terms (#term-*)
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (e) {
        // Ignore clipboard fallback failures
      }
      document.body.removeChild(ta);
      resolve();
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
      copyText(url).then(function () {
        btn.textContent = "Copied";
        btn.classList.add("is-copied");
        window.setTimeout(function () {
          btn.textContent = "#";
          btn.classList.remove("is-copied");
        }, 1600);
      });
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

  // Ballot Archive filter with shareable URL query params (ballots/index.qmd)
  var ballotInput = document.getElementById("ballot-filter");
  if (ballotInput) {
    var typeSel = document.getElementById("ballot-type");
    var proposerSel = document.getElementById("ballot-proposer");
    var topicSel = document.getElementById("ballot-topic");
    var outcomeSel = document.getElementById("ballot-outcome");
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

    function syncBallotUrl(qRaw, typeVal, propVal, topicVal, outVal) {
      if (!window.history || !window.history.replaceState || typeof URLSearchParams === "undefined") return;
      var params = new URLSearchParams();
      if (qRaw) params.set("q", qRaw);
      if (typeVal) params.set("type", typeVal);
      if (propVal) params.set("proposer", propVal);
      if (topicVal) params.set("topic", topicVal);
      if (outVal) params.set("outcome", outVal);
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
      var active = Boolean(q || typeVal || propVal || topicVal || outVal);
      var visible = 0;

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
        if (show) visible += 1;
      });

      grids.forEach(function (grid) {
        var any = grid.querySelector(".ballot-card:not([hidden])");
        var section = grid.closest("section.level2");
        if (section) {
          section.hidden = !any;
        } else {
          grid.hidden = !any;
        }
      });

      if (ballotCount) {
        ballotCount.textContent = "Showing " + visible + " of " + totalCards + " questions";
      }
      if (ballotEmpty) {
        ballotEmpty.hidden = visible > 0;
      }
      if (resetBtn) {
        resetBtn.hidden = !active;
      }
      if (syncUrl !== false) {
        syncBallotUrl(qRaw, typeVal, propVal, topicVal, outVal);
      }
    }

    if (typeof URLSearchParams !== "undefined" && window.location.search) {
      var initParams = new URLSearchParams(window.location.search);
      if (initParams.get("q")) ballotInput.value = initParams.get("q");
      setSelectIfValid(typeSel, initParams.get("type"));
      setSelectIfValid(proposerSel, initParams.get("proposer"));
      setSelectIfValid(topicSel, initParams.get("topic"));
      setSelectIfValid(outcomeSel, initParams.get("outcome"));
      applyBallotFilters(false);
    }

    ballotInput.addEventListener("input", function () {
      applyBallotFilters(true);
    });
    [typeSel, proposerSel, topicSel, outcomeSel].forEach(function (sel) {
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
        applyBallotFilters(true);
        ballotInput.focus();
      });
    }
  }
});
