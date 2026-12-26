/* ==========================================================================
   Sanad Khader — portfolio behaviour (vanilla JS, no dependencies)
   Works on the homepage and on every project page.
   ========================================================================== */
(function () {
  "use strict";

  var CONFIG = window.SITE_CONFIG || {};
  var PROJECTS = window.PROJECTS || [];
  var ROOT = document.body.getAttribute("data-root") || ""; // "" on index, "../" on /project/
  var PAGE = document.body.getAttribute("data-page") || "home";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var loadedAt = Date.now();

  /* ---- shared helpers (js/lib.js) -------------------------------------- */
  var SK = window.SK;
  var h = SK.h, icon = SK.icon, assetPath = SK.assetPath, placeholder = SK.placeholder, ratioLabel = SK.ratioLabel;

  /* ---- homepage: project grid + filters --------------------------------- */
  function renderGrid() {
    var grid = document.getElementById("project-grid");
    if (!grid) return;
    grid.textContent = "";
    PROJECTS.forEach(function (p, i) {
      var media = h("div", { class: "card__media", "data-cursor": "view" });
      if (p.cover.src) {
        media.appendChild(h("img", { src: assetPath(p.cover.src), alt: p.cover.alt || (p.title + " — " + p.categoryLabel + " project cover"), loading: i < 2 ? "eager" : "lazy", decoding: "async" }));
      } else {
        media.appendChild(placeholder({
          name: p.title, top: p.categoryLabel, topRight: p.number,
          label: "Project cover · " + ratioLabel(p.cover.ratio) + " · image placeholder",
          aria: p.title + " cover (image placeholder)"
        }));
      }
      media.appendChild(h("div", { class: "card__overlay" }, [h("span", { class: "card__arrow" }, [icon("i-arrow-ur")])]));

      var info = h("div", { class: "card__info" }, [
        h("span", { class: "card__num", text: p.number }),
        h("h3", { class: "card__title", text: p.title }),
        h("span", { class: "card__cat", text: p.categoryLabel }),
        h("p", { class: "card__desc", text: p.short }),
        p.notice ? h("span", { class: "card__tag", text: "Independent concept — not an Air India product" }) : null
      ]);

      var a = h("a", {
        class: "card reveal", href: ROOT + "project/" + p.slug + ".html", "data-cat": p.category,
        "aria-label": p.title + " — " + p.tagline + " View project", style: "--d:" + ((i % 2) * 0.1) + "s"
      }, [media, info]);
      grid.appendChild(a);
    });
    observeReveals(grid);
  }

  function initFilters() {
    var group = document.getElementById("filters");
    var grid = document.getElementById("project-grid");
    if (!group || !grid) return;
    var buttons = [].slice.call(group.querySelectorAll(".filter"));
    var status = document.getElementById("filter-status");

    function apply(filter, silent) {
      var shown = 0;
      [].forEach.call(grid.querySelectorAll(".card"), function (card) {
        var match = filter === "all" || card.getAttribute("data-cat") === filter;
        card.hidden = !match;
        if (match) {
          shown++;
          card.classList.add("is-in");               // revealed state, so it never stays hidden
          if (!silent && !reduceMotion) {
            card.classList.remove("is-entering");
            void card.offsetWidth;                    // restart the animation
            card.classList.add("is-entering");
          }
        }
      });
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === filter)); });
      if (status && !silent) status.textContent = "Showing " + shown + (shown === 1 ? " project" : " projects");
    }

    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        apply(f, false);
        try {
          var url = new URL(window.location.href);
          if (f === "all") url.searchParams.delete("filter"); else url.searchParams.set("filter", f);
          history.replaceState(null, "", url.pathname + url.search + url.hash);
        } catch (e) { /* history may be unavailable (file://) — filters still work */ }
      });
    });

    var initial = "all";
    try { initial = new URL(window.location.href).searchParams.get("filter") || "all"; } catch (e) {}
    if (["all", "uiux", "branding"].indexOf(initial) === -1) initial = "all";
    if (initial !== "all") apply(initial, true);
  }

  /* ---- project detail page: rendered by js/case-study.js ----------------- */
  function renderProject() {
    var rootEl = document.getElementById("project-root");
    if (!rootEl) return;
    var slug = document.body.getAttribute("data-slug");
    var idx = PROJECTS.findIndex(function (p) { return p.slug === slug; });
    if (idx < 0) { rootEl.appendChild(h("p", { class: "container section", text: "Project not found." })); return; }
    window.CaseStudy.render(PROJECTS[idx], rootEl, { projects: PROJECTS, index: idx });
    observeReveals(rootEl);
  }

  /* ---- navigation -------------------------------------------------------- */
  function initNav() {
    var nav = document.getElementById("nav");
    var toggle = nav.querySelector(".nav__toggle");
    var links = document.getElementById("nav-links");

    function onScroll() { nav.classList.toggle("is-stuck", window.scrollY > 24); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    function setMenu(open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      links.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    }
    toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
    });
    window.matchMedia("(min-width: 881px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });

    // Mobile menu is only reachable when open: keep hidden links out of the tab order.
    var mq = window.matchMedia("(max-width: 880px)");
    function syncInert() {
      var hide = mq.matches && !links.classList.contains("is-open");
      [].forEach.call(links.querySelectorAll("a"), function (a) { a.tabIndex = hide ? -1 : 0; });
    }
    syncInert();
    new MutationObserver(syncInert).observe(links, { attributes: true, attributeFilter: ["class"] });
    mq.addEventListener("change", syncInert);

    var navLinks = [].slice.call(links.querySelectorAll(".nav__link"));
    function setActive(id) {
      navLinks.forEach(function (a) {
        var on = a.getAttribute("data-section") === id;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }
    if (PAGE === "project") { setActive("works"); return; }
    if (!("IntersectionObserver" in window)) return;
    var ids = ["home", "works", "about", "contact"];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ids.forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    setActive("home");
  }

  /* ---- scroll reveal ----------------------------------------------------- */
  var revealIO = null;
  function observeReveals(scope) {
    var items = [].slice.call((scope || document).querySelectorAll(".reveal:not(.is-in)"));
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || reduceMotion) { items.forEach(function (i) { i.classList.add("is-in"); }); return; }
    if (!revealIO) {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-in"); revealIO.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    items.forEach(function (i) { revealIO.observe(i); });
  }

  /* ---- custom cursor ----------------------------------------------------- */
  function initCursor() {
    var c = document.getElementById("cursor");
    if (!c || !finePointer) return;
    document.body.classList.add("has-cursor");
    var x = -100, y = -100, tx = x, ty = y, raf = null;

    function loop() {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2;
      c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      if (Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1) raf = requestAnimationFrame(loop); else raf = null;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }

    document.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!c.classList.contains("is-on")) { x = tx; y = ty; c.classList.add("is-on"); }
      kick();
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", function () { c.classList.remove("is-on"); });
    document.documentElement.addEventListener("mouseenter", function () { c.classList.add("is-on"); });
    document.addEventListener("mousedown", function () { c.classList.add("is-down"); });
    document.addEventListener("mouseup", function () { c.classList.remove("is-down"); });

    var INTERACTIVE = "a, button, select, label, summary, [role='button']";
    var TEXT = "input:not([type='checkbox']):not([type='radio']), textarea";
    document.addEventListener("mouseover", function (e) {
      var t = e.target;
      var view = t.closest && t.closest("[data-cursor='view']");
      c.classList.toggle("is-view", !!view);
      c.classList.toggle("is-text", !!(t.closest && t.closest(TEXT)));
      c.classList.toggle("is-link", !view && !!(t.closest && t.closest(INTERACTIVE)));
    }, { passive: true });
  }

  /* ---- contact form ------------------------------------------------------ */
  function initForm() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    var tel = window.PhoneField ? window.PhoneField.init() : null;

    var btn = document.getElementById("submit-btn");
    var btnText = btn.querySelector(".btn__text");
    var status = document.getElementById("form-status");
    var sending = false, cooldownUntil = 0;

    function setError(id, msg) {
      var input = form.querySelector("#" + id);
      var field = input.closest(".field");
      var err = field.querySelector(".field__error");
      field.classList.toggle("has-error", !!msg);
      err.textContent = msg || "";
      if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    }
    function showStatus(kind, nodes) {
      status.className = "form__status is-visible is-" + kind;
      status.textContent = "";
      nodes.forEach(function (n) { status.appendChild(typeof n === "string" ? document.createTextNode(n) : n); });
      status.focus({ preventScroll: false });
    }
    function mailLink() { return h("a", { href: "mailto:" + CONFIG.CONTACT_EMAIL, text: CONFIG.CONTACT_EMAIL }); }

    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function validate() {
      var name = form.name.value.trim(), email = form.email.value.trim(), msg = form.message.value.trim();
      var firstBad = null;
      function bad(id, text) { setError(id, text); if (!firstBad) firstBad = form.querySelector("#" + id); }

      setError("f-name", ""); setError("f-email", ""); setError("f-phone", ""); setError("f-message", "");
      if (name.length < 2) bad("f-name", "Please enter your full name.");
      if (!email) bad("f-email", "Please enter your email address.");
      else if (!EMAIL_RE.test(email)) bad("f-email", "That email address doesn’t look right.");

      // Phone is optional; if present it must be a valid number for the selected country.
      var phone = { phone: "", phone_e164: "", phone_country: "", phone_country_code: "" };
      if (tel) {
        var v = tel.value();
        if (!v.empty) {
          if (!v.valid) bad("f-phone", tel.errorMessage());
          else phone = { phone: v.international, phone_e164: v.e164, phone_country: v.countryName, phone_country_code: v.dial };
        }
      }
      if (msg.length < 10) bad("f-message", msg ? "Please add a few more details (at least 10 characters)." : "Please write a message.");
      return { ok: !firstBad, first: firstBad, data: Object.assign({ name: name, email: email, message: msg }, phone) };
    }

    // Clear an error as soon as the person starts fixing it.
    ["f-name", "f-email", "f-phone", "f-message"].forEach(function (id) {
      form.querySelector("#" + id).addEventListener("input", function () { setError(id, ""); });
    });
    var ccBtn = document.getElementById("tel-btn");
    if (ccBtn) ccBtn.addEventListener("click", function () { setError("f-phone", ""); });

    function endpointReady() { return /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(CONFIG.FORMSPREE_ENDPOINT || ""); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sending) return;                                   // duplicate-submission guard
      if (Date.now() < cooldownUntil) {
        showStatus("error", ["Your message was just sent. Please wait a few seconds before sending another."]);
        return;
      }
      status.className = "form__status";

      var v = validate();
      if (!v.ok) { v.first.focus(); return; }

      // Spam checks. A bot gets an error — never a fake "success".
      var trap = form.querySelector("[name='_gotcha']").value;
      if (trap || Date.now() - loadedAt < 3000) {
        showStatus("error", ["We couldn’t send that. Please try again in a moment, or email ", mailLink(), "."]);
        return;
      }

      // Honest handling of an unconfigured form: do not pretend, do not send.
      if (!endpointReady()) {
        showStatus("error", ["This form isn’t connected to email yet, so your message has not been sent. Please write to ", mailLink(), " directly."]);
        return;
      }

      sending = true;
      btn.disabled = true; btn.classList.add("is-loading"); btn.setAttribute("aria-busy", "true");
      btnText.textContent = "Sending…";

      var ctrl = "AbortController" in window ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;

      fetch(CONFIG.FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          name: v.data.name, email: v.data.email, message: v.data.message,
          phone: v.data.phone, phone_e164: v.data.phone_e164,
          phone_country: v.data.phone_country, phone_country_code: v.data.phone_country_code,
          _subject: "New portfolio enquiry from " + v.data.name, _gotcha: ""
        }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) { return { res: res, body: body }; });
      }).then(function (r) {
        if (r.res.ok && r.body.ok !== false) {
          form.reset();
          if (tel) tel.reset();
          cooldownUntil = Date.now() + 15000;
          showStatus("success", ["Thank you — your message has been sent. I’ll reply by email."]);
        } else {
          var msg = r.body && r.body.errors && r.body.errors.length ? r.body.errors.map(function (x) { return x.message; }).join(" ") : "";
          showStatus("error", [(msg || "The message could not be sent.") + " Please try again, or email ", mailLink(), "."]);
        }
      }).catch(function () {
        showStatus("error", ["The message could not be sent — check your connection and try again, or email ", mailLink(), "."]);
      }).then(function () {
        if (timer) clearTimeout(timer);
        sending = false;
        btn.disabled = false; btn.classList.remove("is-loading"); btn.removeAttribute("aria-busy");
        btnText.textContent = "Send Message";
      });
    });
  }

  /* ---- misc -------------------------------------------------------------- */
  function initMisc() {
    [].forEach.call(document.querySelectorAll("[data-year]"), function (el) { el.textContent = new Date().getFullYear(); });
    // Hero entrance
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("is-loaded"); }); });
    // Back to top: smooth, and keeps keyboard focus sensible.
    [].forEach.call(document.querySelectorAll("[data-top]"), function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        var skip = document.querySelector(".skip-link"); if (skip) skip.focus({ preventScroll: true });
        if (skip) skip.blur();
      });
    });
  }

  /* ---- boot -------------------------------------------------------------- */
  initNav();
  renderGrid();
  initFilters();
  renderProject();
  initForm();
  initCursor();
  initMisc();
  observeReveals(document);
})();
