/* ==========================================================================
   International phone field: flag + calling code button, searchable country
   list, as-you-type formatting and validation (libphonenumber-js, self-hosted).
   Exposes window.PhoneField.init() → { value(), validate(), reset(), input }
   ========================================================================== */
(function () {
  "use strict";
  var SK = window.SK, h = SK.h;
  var LP = window.libphonenumber;
  var DEFAULT = "AE";

  function init() {
    var wrap = document.getElementById("tel");
    if (!wrap || !LP) return null;

    var btn = document.getElementById("tel-btn");
    var flagImg = document.getElementById("tel-flag");
    var codeEl = document.getElementById("tel-code");
    var input = document.getElementById("f-phone");
    var pop = document.getElementById("tel-pop");
    var search = document.getElementById("tel-search");
    var list = document.getElementById("tel-list");
    var empty = document.getElementById("tel-empty");
    var hidden = document.getElementById("f-cc");

    var names;
    try { names = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) { names = null; }
    function countryName(iso) { try { return (names && names.of(iso)) || iso; } catch (e) { return iso; } }

    var countries = LP.getCountries().map(function (iso) {
      return { iso: iso, name: countryName(iso), dial: "+" + LP.getCountryCallingCode(iso) };
    }).filter(function (c) { return c.name && c.name !== c.iso || c.iso === "AC" ? true : false; })
      .sort(function (a, b) { return a.name.localeCompare(b.name, "en"); });

    var current = DEFAULT;
    var opts = [];
    var activeIdx = -1;

    function flagSrc(iso) { return SK.ROOT + "assets/vendor/flags/" + iso + ".svg"; }

    /* ---- build the option list once ------------------------------------- */
    countries.forEach(function (c, i) {
      var img = h("img", { src: flagSrc(c.iso), alt: "", width: 24, height: 16, loading: "lazy" });
      img.addEventListener("error", function () { img.style.visibility = "hidden"; });
      var li = h("li", { class: "tel__opt", role: "option", id: "tel-opt-" + c.iso, "data-iso": c.iso, "aria-selected": "false" },
        [img, h("span", { text: c.name }), h("span", { class: "dial", text: c.dial })]);
      li.__c = c;
      li.__hay = (c.name + " " + c.iso + " " + c.dial + " " + c.dial.slice(1)).toLowerCase();
      li.addEventListener("click", function () { select(c.iso, true); close(true); });
      li.addEventListener("mousemove", function () { setActive(opts.indexOf(li), false); });
      list.appendChild(li);
      opts.push(li);
    });

    function visibleOpts() { return [].filter.call(list.children, function (o) { return !o.hidden; }); }
    function setActive(idx, scroll) {
      opts.forEach(function (o) { o.classList.remove("is-active"); });
      activeIdx = idx;
      var o = opts[idx];
      if (!o) { search.removeAttribute("aria-activedescendant"); return; }
      o.classList.add("is-active");
      search.setAttribute("aria-activedescendant", o.id);
      if (scroll) o.scrollIntoView({ block: "nearest" });
    }
    // Where several countries share one calling code, the main country is listed first.
    var MAIN = { "1": "US", "7": "RU", "39": "IT", "44": "GB", "47": "NO", "61": "AU", "212": "MA", "262": "RE", "358": "FI", "590": "GP", "599": "CW" };
    function filter() {
      var raw = search.value.trim().toLowerCase();
      var isDial = /^\+?\d+$/.test(raw);
      var q = raw.replace(/^\+/, "");
      var any = false;
      opts.forEach(function (o) {
        var m;
        if (!q) m = true;
        else if (isDial) m = o.__c.dial.slice(1).indexOf(q) === 0;   // "44" / "+44" → calling codes starting 44
        else m = o.__hay.indexOf(q) !== -1;
        o.hidden = !m; if (m) any = true;
      });
      if (isDial && q) {   // exact calling-code matches first, main country first
        var pool = opts.filter(function (o) { return !o.hidden; });
        pool.sort(function (a, b) {
          var ea = a.__c.dial.slice(1) === q ? 0 : 1, eb = b.__c.dial.slice(1) === q ? 0 : 1;
          if (ea !== eb) return ea - eb;
          var ma = MAIN[a.__c.dial.slice(1)] === a.__c.iso ? 0 : 1, mb = MAIN[b.__c.dial.slice(1)] === b.__c.iso ? 0 : 1;
          if (ma !== mb) return ma - mb;
          return a.__c.name.localeCompare(b.__c.name, "en");
        });
        pool.forEach(function (o) { list.appendChild(o); });
      } else if (!q) {
        opts.forEach(function (o) { list.appendChild(o); });   // restore alphabetical order
      }
      empty.hidden = any;
      var firstEl = [].filter.call(list.children, function (o) { return !o.hidden; })[0];
      setActive(firstEl ? opts.indexOf(firstEl) : -1, true);
      list.scrollTop = 0;
    }

    /* ---- open / close ---------------------------------------------------- */
    function open() {
      pop.hidden = false; btn.setAttribute("aria-expanded", "true");
      search.value = ""; filter();
      var sel = opts.findIndex(function (o) { return o.__c.iso === current; });
      setActive(sel, true);
      search.focus({ preventScroll: true });
    }
    function close(refocus) {
      if (pop.hidden) return;
      pop.hidden = true; btn.setAttribute("aria-expanded", "false");
      if (refocus) btn.focus({ preventScroll: true });
    }
    btn.addEventListener("click", function () { pop.hidden ? open() : close(true); });
    btn.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" && pop.hidden) { e.preventDefault(); open(); } });
    document.addEventListener("pointerdown", function (e) { if (!pop.hidden && !wrap.contains(e.target)) close(false); });
    search.addEventListener("input", filter);
    search.addEventListener("keydown", function (e) {
      var vis = visibleOpts();
      var pos = vis.indexOf(opts[activeIdx]);
      if (e.key === "ArrowDown") { e.preventDefault(); if (vis.length) setActive(opts.indexOf(vis[Math.min(pos + 1, vis.length - 1)]), true); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (vis.length) setActive(opts.indexOf(vis[Math.max(pos - 1, 0)]), true); }
      else if (e.key === "Home") { e.preventDefault(); if (vis.length) setActive(opts.indexOf(vis[0]), true); }
      else if (e.key === "End") { e.preventDefault(); if (vis.length) setActive(opts.indexOf(vis[vis.length - 1]), true); }
      else if (e.key === "Enter") { e.preventDefault(); var o = opts[activeIdx]; if (o && !o.hidden) { select(o.__c.iso, true); close(true); } }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === "Tab") { close(false); }
    });

    /* ---- selection ------------------------------------------------------- */
    function select(iso, reformat) {
      current = iso;
      var c = countries.filter(function (x) { return x.iso === iso; })[0];
      if (!c) return;
      flagImg.src = flagSrc(iso); flagImg.style.visibility = "";
      codeEl.textContent = c.dial;
      hidden.value = c.dial;
      btn.setAttribute("aria-label", "Country calling code: " + c.name + " " + c.dial + ". Change country");
      opts.forEach(function (o) { o.setAttribute("aria-selected", String(o.__c.iso === iso)); });
      if (reformat) { input.value = formatNational(digitsOf(input.value)); }
    }

    /* ---- as-you-type formatting ----------------------------------------- */
    function digitsOf(v) { return String(v).replace(/\D/g, ""); }
    function formatNational(digits) {
      if (!digits) return "";
      var f = new LP.AsYouType(current);
      return f.input(digits);
    }
    input.addEventListener("input", function () {
      var raw = input.value;
      var caret = input.selectionStart;
      var digitsBefore = digitsOf(raw.slice(0, caret)).length;

      // A full international number (typed or pasted): detect the country and switch to it.
      if (/^\s*(\+|00)/.test(raw)) {
        var intl = raw.replace(/^\s*00/, "+");
        var a = new LP.AsYouType(); a.input(intl);
        var iso = a.getCountry();
        if (iso && countries.some(function (c) { return c.iso === iso; })) {
          select(iso, false);
          input.value = formatNational(a.getNationalNumber());
          return;
        }
        return; // still typing the calling code — leave it alone
      }
      var formatted = formatNational(digitsOf(raw));
      input.value = formatted;
      // restore caret by counting digits
      var pos = 0, seen = 0;
      while (pos < formatted.length && seen < digitsBefore) { if (/\d/.test(formatted[pos])) seen++; pos++; }
      try { input.setSelectionRange(pos, pos); } catch (e) {}
    });

    /* ---- API ------------------------------------------------------------- */
    function value() {
      var raw = input.value.trim();
      if (!raw) return { empty: true };
      var intl = /^\s*(\+|00)/.test(raw) ? raw.replace(/^\s*00/, "+") : null;
      var p = LP.parsePhoneNumberFromString(intl || raw, intl ? undefined : current);
      var c = countries.filter(function (x) { return x.iso === (p && p.country || current); })[0] || {};
      return {
        empty: false, valid: !!(p && p.isValid()), parsed: p,
        e164: p ? p.number : "",
        international: p ? p.formatInternational() : "",
        national: p ? p.formatNational() : raw,
        iso: p && p.country || current,
        countryName: c.name || "", dial: c.dial || ("+" + (p ? p.countryCallingCode : ""))
      };
    }
    function errorMessage() {
      var c = countries.filter(function (x) { return x.iso === current; })[0];
      return "Enter a valid phone number for " + c.name + " (" + c.dial + ").";
    }
    function reset() { input.value = ""; select(DEFAULT, false); search.value = ""; close(false); }

    select(DEFAULT, false);
    return { value: value, errorMessage: errorMessage, reset: reset, input: input };
  }

  window.PhoneField = { init: init };
})();
