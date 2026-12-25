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

  // Ballot Archive filter (ballots/index.qmd)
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

    function applyBallotFilters() {
      var q = ballotInput.value.trim().toLowerCase();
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
    }

    ballotInput.addEventListener("input", applyBallotFilters);
    [typeSel, proposerSel, topicSel, outcomeSel].forEach(function (sel) {
      if (sel) sel.addEventListener("change", applyBallotFilters);
    });
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        ballotInput.value = "";
        if (typeSel) typeSel.value = "";
        if (proposerSel) proposerSel.value = "";
        if (topicSel) topicSel.value = "";
        if (outcomeSel) outcomeSel.value = "";
        applyBallotFilters();
        ballotInput.focus();
      });
    }
  }
});
