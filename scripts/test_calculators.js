"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const siteJsPath = path.join(__dirname, "..", "_extensions", "site-assets", "site.js");
const siteJsCode = fs.readFileSync(siteJsPath, "utf8");

function makeElement(id, opts) {
  const o = opts || {};
  const listeners = {};
  const attrs = Object.assign({}, o.attrs || {});
  const classes = new Set(o.classes || []);
  const el = {
    id: id || "",
    value: o.value !== undefined ? String(o.value) : "",
    checked: Boolean(o.checked),
    hidden: Boolean(o.hidden),
    textContent: o.textContent || "",
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classes.has(c)) classes.delete(c);
          else classes.add(c);
        } else if (force) classes.add(c);
        else classes.delete(c);
      },
      contains: (c) => classes.has(c),
    },
    setAttribute: (k, v) => { attrs[k] = String(v); },
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    addEventListener: (ev, fn) => {
      listeners[ev] = listeners[ev] || [];
      listeners[ev].push(fn);
    },
    dispatch: (ev) => {
      (listeners[ev] || []).forEach((fn) => fn({ target: el, preventDefault() {} }));
    },
    querySelectorAll: () => [],
    querySelector: () => null,
    focus: () => {},
  };
  return el;
}

function bootWithElements(byId) {
  let domReady = null;
  const document = {
    body: makeElement("body"),
    addEventListener: (ev, fn) => {
      if (ev === "DOMContentLoaded") domReady = fn;
    },
    getElementById: (id) => byId[id] || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: (tag) => makeElement(tag),
  };
  const window = {
    location: { origin: "https://example.invalid", pathname: "/tools/", protocol: "https:", hostname: "example.invalid", search: "", hash: "" },
    localStorage: { getItem: () => null, setItem: () => {} },
    addEventListener: () => {},
    removeEventListener: () => {},
    setTimeout: () => 0,
    print: () => {},
  };
  const sandbox = {
    window,
    document,
    navigator: {},
    URL,
    URLSearchParams,
    console,
    Date,
    Math,
    Number,
    String,
    Array,
    Boolean,
    RegExp,
    Promise,
    parseFloat,
    parseInt,
    isFinite,
    isNaN,
  };
  vm.runInNewContext(siteJsCode, sandbox, { filename: "site.js" });
  assert.strictEqual(typeof domReady, "function", "DOMContentLoaded handler should register");
  domReady();
  return byId;
}

// 1. Ground Rent Redemption Calculator (Md. Code, Real Property § 8-804, § 8-805, § 8-806, § 8-707)
(function testGroundRent() {
  const els = {
    "ground-rent-calc": makeElement("ground-rent-calc"),
    "gr-annual-rent": makeElement("gr-annual-rent", { value: "90" }),
    "gr-era": makeElement("gr-era", { value: "1888-1982" }),
    "gr-pre1884-wrap": makeElement("gr-pre1884-wrap", { hidden: true }),
    "gr-irredeemable": makeElement("gr-irredeemable", { checked: false }),
    "gr-registered": makeElement("gr-registered", { value: "yes" }),
    "gr-unpaid-years": makeElement("gr-unpaid-years", { value: "0" }),
    "gr-method": makeElement("gr-method", { value: "sdat-regular" }),
    "gr-redemption-price": makeElement("gr-redemption-price"),
    "gr-formula-note": makeElement("gr-formula-note"),
    "gr-out-buyout": makeElement("gr-out-buyout"),
    "gr-out-backrent": makeElement("gr-out-backrent"),
    "gr-out-fee": makeElement("gr-out-fee"),
    "gr-out-total": makeElement("gr-out-total"),
    "gr-context-note": makeElement("gr-context-note"),
    "gr-status-callout": makeElement("gr-status-callout", { hidden: true }),
  };
  bootWithElements(els);

  // 6% era (16.66x): $90 * 16.66 = $1,499.40; + $20 SDAT regular fee = $1,519.40
  assert.strictEqual(els["gr-redemption-price"].textContent, "$1,499.40");
  assert.strictEqual(els["gr-out-total"].textContent, "$1,519.40");

  // 12% era (8.33x): $90 * 8.33 = $749.70; + $20 = $769.70
  els["gr-era"].value = "1982-2007";
  els["gr-era"].dispatch("change");
  assert.strictEqual(els["gr-redemption-price"].textContent, "$749.70");
  assert.strictEqual(els["gr-out-total"].textContent, "$769.70");

  // 4% era (25x): $90 * 25 = $2,250.00
  els["gr-era"].value = "1884-1888";
  els["gr-era"].dispatch("change");
  assert.strictEqual(els["gr-redemption-price"].textContent, "$2,250.00");

  // 3-year back-rent cap (§ 8-806): 5 unpaid years capped at 3 ($270.00)
  els["gr-era"].value = "1888-1982";
  els["gr-era"].dispatch("change");
  els["gr-unpaid-years"].value = "5";
  els["gr-unpaid-years"].dispatch("input");
  assert.strictEqual(els["gr-out-backrent"].textContent, "$270.00 (capped at 3 of 5 yrs)");
  assert.strictEqual(els["gr-out-total"].textContent, "$1,789.40");

  // Unregistered lease (§ 8-707): $0 collectible back rent
  els["gr-registered"].value = "no";
  els["gr-registered"].dispatch("change");
  assert.strictEqual(els["gr-out-backrent"].textContent, "$0.00 (not collectible while unregistered)");
  assert.ok(els["gr-status-callout"].textContent.includes("8-707"), "Unregistered callout must cite § 8-707");

  // Pre-1884 preserved irredeemable (§ 8-805)
  els["gr-era"].value = "pre-1884";
  els["gr-irredeemable"].checked = true;
  els["gr-era"].dispatch("change");
  assert.strictEqual(els["gr-redemption-price"].textContent, "Negotiable");
})();

// 2. Citizen Petition Threshold Calculator (Md. Const. art. XI-A § 5; EL Title 6)
(function testPetitionCalculator() {
  const els = {
    "petition-calc": makeElement("petition-calc"),
    "pt-election": makeElement("pt-election", { value: "2028-11-07" }),
    "pt-custom-wrap": makeElement("pt-custom-wrap", { hidden: true }),
    "pt-custom-date": makeElement("pt-custom-date", { value: "2028-11-07" }),
    "pt-validity": makeElement("pt-validity", { value: "65" }),
    "pt-weeks": makeElement("pt-weeks", { value: "12" }),
    "pt-volunteers": makeElement("pt-volunteers", { value: "20" }),
    "pt-raw-target": makeElement("pt-raw-target"),
    "pt-formula-note": makeElement("pt-formula-note"),
    "pt-out-buffer": makeElement("pt-out-buffer"),
    "pt-out-weekly": makeElement("pt-out-weekly"),
    "pt-out-per-vol": makeElement("pt-out-per-vol"),
    "pt-date-start": makeElement("pt-date-start"),
    "pt-date-file": makeElement("pt-date-file"),
    "pt-date-verify": makeElement("pt-date-verify"),
    "pt-date-court": makeElement("pt-date-court"),
    "pt-date-effective": makeElement("pt-date-effective"),
  };
  bootWithElements(els);

  assert.strictEqual(els["pt-raw-target"].textContent, "15,385");
  assert.strictEqual(els["pt-out-buffer"].textContent, "+5,385");
  assert.strictEqual(els["pt-date-file"].textContent, "July 31, 2028");
  // August 20, 2028 is Sunday -> shifts to Monday under EL § 1-301(b)
  assert.strictEqual(els["pt-date-verify"].textContent, "August 21, 2028 (next business day)");
  assert.strictEqual(els["pt-date-court"].textContent, "August 30, 2028");
  assert.strictEqual(els["pt-date-effective"].textContent, "December 7, 2028");

  // Custom Sunday election (2028-11-05): -99 days is Sat July 29 -> Mon July 31 under EL § 1-301(b)
  els["pt-election"].value = "custom";
  els["pt-custom-date"].value = "2028-11-05";
  els["pt-election"].dispatch("change");
  assert.strictEqual(els["pt-date-file"].textContent, "July 31, 2028 (next business day)");
})();

// 3. Bond & Household Tax-Impact Explorer
(function testTaxImpact() {
  const els = {
    "tax-impact-calc": makeElement("tax-impact-calc"),
    "ti-value": makeElement("ti-value", { value: "200000" }),
    "ti-occupancy": makeElement("ti-occupancy", { value: "owner" }),
    "ti-district": makeElement("ti-district", { value: "0" }),
    "ti-bond-pkg": makeElement("ti-bond-pkg", { value: "280" }),
    "ti-custom-bond-wrap": makeElement("ti-custom-bond-wrap", { hidden: true }),
    "ti-custom-bond": makeElement("ti-custom-bond", { value: "100" }),
    "ti-rate": makeElement("ti-rate", { value: "4.5" }),
    "ti-annual-tax": makeElement("ti-annual-tax"),
    "ti-monthly-note": makeElement("ti-monthly-note"),
    "ti-out-city": makeElement("ti-out-city"),
    "ti-out-state": makeElement("ti-out-state"),
    "ti-out-sbd": makeElement("ti-out-sbd"),
    "ti-out-cyf": makeElement("ti-out-cyf"),
    "ti-out-ds": makeElement("ti-out-ds"),
    "ti-out-cents": makeElement("ti-out-cents"),
    "ti-out-home-bond": makeElement("ti-out-home-bond"),
    "ti-context-note": makeElement("ti-context-note"),
  };
  bootWithElements(els);

  // FY2027 THTC average effective rate $2.038/$100 ($4,076.00 City + $224.00 State = $4,300.00)
  assert.strictEqual(els["ti-annual-tax"].textContent, "$4,300.00");
  assert.strictEqual(els["ti-out-city"].textContent, "$4,076.00");
  assert.strictEqual(els["ti-out-state"].textContent, "$224.00");
  assert.strictEqual(els["ti-out-cyf"].textContent, "$60.00");
  assert.strictEqual(els["ti-out-ds"].textContent, "$21.5M / yr");
  assert.strictEqual(els["ti-out-cents"].textContent, "$0.043 / $100");
  assert.strictEqual(els["ti-out-home-bond"].textContent, "$85.25 / yr ($7.10 / mo)");

  // Switch to non-owner nominal rate + Charles Village SBD (+$0.125) on $300k
  els["ti-value"].value = "300000";
  els["ti-occupancy"].value = "standard";
  els["ti-district"].value = "0.125";
  els["ti-district"].dispatch("change");
  assert.strictEqual(els["ti-annual-tax"].textContent, "$7,455.00");
  assert.strictEqual(els["ti-out-sbd"].textContent, "$375.00");
})();

// 4. Bond Tracker ARIA keyboard tab navigation
(function testBondTrackerTabs() {
  const tabs = [
    makeElement("bt-tab-auth", { attrs: { "data-bt-tab": "auth", "aria-selected": "true", tabindex: "0" }, classes: ["is-active"] }),
    makeElement("bt-tab-budget", { attrs: { "data-bt-tab": "budget", "aria-selected": "false", tabindex: "-1" } }),
    makeElement("bt-tab-unissued", { attrs: { "data-bt-tab": "unissued", "aria-selected": "false", tabindex: "-1" } }),
    makeElement("bt-tab-capex", { attrs: { "data-bt-tab": "capex", "aria-selected": "false", tabindex: "-1" } }),
  ];
  const panels = [
    makeElement("bt-panel-auth", { hidden: false }),
    makeElement("bt-panel-budget", { hidden: true }),
    makeElement("bt-panel-unissued", { hidden: true }),
    makeElement("bt-panel-capex", { hidden: true }),
  ];
  let focusedId = null;
  tabs.forEach((t) => {
    t.focus = () => { focusedId = t.id; };
    const origDispatch = t.dispatch;
    t.dispatchKey = (key) => {
      // Trigger keydown handlers registered via addEventListener
      t.addEventListener && null;
      return origDispatch;
    };
  });
  const keyListeners = new Map();
  tabs.forEach((t) => {
    const origAdd = t.addEventListener;
    t.addEventListener = (ev, fn) => {
      if (ev === "keydown") {
        const arr = keyListeners.get(t.id) || [];
        arr.push(fn);
        keyListeners.set(t.id, arr);
      }
      origAdd(ev, fn);
    };
  });
  const app = makeElement("bond-tracker-app");
  app.querySelectorAll = (sel) => {
    if (sel === "[data-bt-tab]") return tabs;
    if (sel === ".bt-panel") return panels;
    return [];
  };
  bootWithElements({ "bond-tracker-app": app });

  function pressKey(tab, key) {
    (keyListeners.get(tab.id) || []).forEach((fn) => fn({ key, preventDefault() {} }));
  }

  pressKey(tabs[0], "ArrowRight");
  assert.strictEqual(tabs[1].getAttribute("aria-selected"), "true");
  assert.strictEqual(tabs[1].getAttribute("tabindex"), "0");
  assert.strictEqual(tabs[0].getAttribute("tabindex"), "-1");
  assert.strictEqual(panels[1].hidden, false);
  assert.strictEqual(panels[0].hidden, true);
  assert.strictEqual(focusedId, "bt-tab-budget");

  pressKey(tabs[1], "End");
  assert.strictEqual(tabs[3].getAttribute("aria-selected"), "true");
  assert.strictEqual(panels[3].hidden, false);
  assert.strictEqual(focusedId, "bt-tab-capex");

  pressKey(tabs[3], "Home");
  assert.strictEqual(tabs[0].getAttribute("aria-selected"), "true");
  assert.strictEqual(panels[0].hidden, false);
  assert.strictEqual(focusedId, "bt-tab-auth");
})();

console.log("Calculator and UI unit tests passed (ground-rent, petition-threshold, tax-impact, bond-tracker-tabs).");
