/* ==========================================================================
   Hero & hover effects: name → cartoon portrait,
   role → software-logo burst, location → waving UAE flag.
   Hover on mouse devices; tap on touch devices. Honours reduced motion.
   ========================================================================== */
(function () {
  "use strict";
  var SK = window.SK, h = SK.h;
  var CFG = window.SITE_CONFIG || {};
  var reduce = SK.reduceMotion;
  var fine = SK.finePointer;

  /* ---- real cartoon avatar, if configured -------------------------------- */
  var cartoon = document.querySelector("[data-cartoon]");
  if (cartoon && CFG.CARTOON_PORTRAIT) {
    cartoon.textContent = "";
    cartoon.classList.add("has-photo");
    cartoon.appendChild(h("img", { src: CFG.CARTOON_PORTRAIT, alt: "", width: 148, height: 148, loading: "lazy" }));
    var lab = document.querySelector("[data-cartoon-label]");
    if (lab) lab.textContent = "Hi, I’m Sanad";
  }

  /* ---- name → cartoon popover (hover/focus on mouse, tap toggles on touch) */
  var name = document.getElementById("name-hover");
  if (name) {
    function setOpen(v) { name.classList.toggle("is-open", v); name.setAttribute("aria-expanded", String(v)); }
    name.addEventListener("click", function () { setOpen(!name.classList.contains("is-open")); });
    name.addEventListener("blur", function () { setOpen(false); });
    document.addEventListener("click", function (e) { if (!name.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    if (fine) {
      // On a mouse the CSS :hover/:focus rules do the work; the click toggle would fight them.
      name.addEventListener("click", function () { name.classList.remove("is-open"); });
    }
  }

  /* ---- role → software burst -------------------------------------------- */
  var LOGOS = [
    { src: "assets/software/figma.svg", name: "Figma" },
    { src: "assets/software/photoshop.svg", name: "Photoshop" },
    { src: "assets/software/illustrator.svg", name: "Illustrator" },
    { src: "assets/software/premiere-pro.svg", name: "Premiere Pro" }
  ];
  // Fan the four logos out above/around the text; small deterministic jitter keeps it organic.
  var ANGLES = [-168, -128, -52, -12];
  var RADIUS = [74, 92, 92, 74];

  function burst(el) {
    if (el.__busy) return;
    el.__busy = true;
    var box = h("span", { class: "burst", "aria-hidden": "true" });
    var anims = [];
    LOGOS.forEach(function (l, i) {
      var tile = h("span", { class: "burst__logo" }, [h("img", { src: l.src, alt: "", width: 22, height: 22 })]);
      box.appendChild(tile);
      var a = ANGLES[i] * Math.PI / 180, r = RADIUS[i];
      var x = Math.cos(a) * r * 1.7, y = Math.sin(a) * r * 0.62;   // wider than tall: fans out sideways, covers less text
      var rot = (i % 2 ? 1 : -1) * (8 + i * 3);
      var keys, opts;
      if (reduce) {
        // No travel: a quiet fade at the final position.
        keys = [{ opacity: 0, transform: "translate(" + x + "px," + y + "px)" }, { opacity: 1, offset: 0.25, transform: "translate(" + x + "px," + y + "px)" }, { opacity: 1, offset: 0.75, transform: "translate(" + x + "px," + y + "px)" }, { opacity: 0, transform: "translate(" + x + "px," + y + "px)" }];
        opts = { duration: 1400, delay: i * 40, fill: "both" };
      } else {
        keys = [
          { opacity: 0, transform: "translate(0,0) scale(0.3) rotate(0deg)" },
          { opacity: 1, offset: 0.35, transform: "translate(" + x + "px," + y + "px) scale(1.08) rotate(" + rot + "deg)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          { opacity: 1, offset: 0.7, transform: "translate(" + x * 1.04 + "px," + (y - 6) + "px) scale(1) rotate(" + rot * 0.5 + "deg)" },
          { opacity: 0, transform: "translate(" + x * 1.12 + "px," + (y - 22) + "px) scale(0.85) rotate(" + rot * 0.2 + "deg)" }
        ];
        opts = { duration: 1700, delay: i * 70, fill: "both", easing: "ease-out" };
      }
      anims.push({ node: tile, keys: keys, opts: opts });
    });
    el.appendChild(box);
    var last;
    anims.forEach(function (a) { last = a.node.animate(a.keys, a.opts); });
    last.onfinish = function () { box.remove(); el.__busy = false; };
    last.oncancel = function () { box.remove(); el.__busy = false; };
  }
  [].forEach.call(document.querySelectorAll("[data-burst]"), function (el) {
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") burst(el); });
    el.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") burst(el); });
  });

  /* ---- location → UAE flag ---------------------------------------------- */
  [].forEach.call(document.querySelectorAll("[data-flag]"), function (el) {
    var wave = h("span", { class: "flagpop__wave" });
    for (var i = 0; i < 12; i++) wave.appendChild(h("i", { style: "--i:" + i }));
    var pop = h("span", { class: "flagpop", "aria-hidden": "true" }, [wave]);
    el.appendChild(pop);
    // Touch: the CSS shows a small static flag permanently; nothing to toggle.
    // Keyboard/mouse hover is pure CSS (:hover), which also covers hover-capable touch laptops.
  });
})();
