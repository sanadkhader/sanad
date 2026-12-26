/* ==========================================================================
   Hero portrait — pixel-tile flip.

   The cutout photo is redrawn on a <canvas> as a grid of small tiles.
     • On load the tiles flip in as coloured pixels that resolve into the photo.
     • Moving the cursor (or dragging a finger) across the photo flips the tiles it
       passes over: each one turns edge-on, shows its flat "pixel" colour for an
       instant, and turns back into the same photo.
   The plain <img> stays in the page for screen readers, no-JS visitors and
   reduced-motion users (who see the still photo and no animation).

   Drawing only — never reads pixels back — so it also works when the site is opened
   straight from a folder (file://), where browsers block canvas read-back.
   ========================================================================== */
(function () {
  "use strict";
  var SK = window.SK, CFG = window.SITE_CONFIG || {};
  var stage = document.querySelector("[data-portrait-stage]");
  if (!stage) return;
  var img = stage.querySelector(".portrait__img");
  var canvas = stage.querySelector(".portrait__canvas");
  var root = document.documentElement;
  var coarse = window.matchMedia("(hover: none)").matches;

  function giveUp() { root.classList.add("no-tiles"); }
  if (SK.reduceMotion || !canvas || !canvas.getContext) { giveUp(); return; }
  if (CFG.HERO_PORTRAIT && img.getAttribute("src") !== CFG.HERO_PORTRAIT) img.src = CFG.HERO_PORTRAIT;

  var ctx, dpr, CW, CH, NW, NH, cols, rows, cw, ch, mosaic, tiles = [], anims = [], raf = 0;
  var entered = false, interacted = false, hintTimer = 0;

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function now() { return performance.now(); }

  /* ---- grid ------------------------------------------------------------- */
  function buildMosaic() {
    // One pixel per tile (the tile's average colour + coverage), made by repeated halving
    // so the browser averages rather than skips pixels.
    var src = img, w = NW, h = NH;
    while (w / 2 >= cols * 1.5 && h / 2 >= rows * 1.5) {
      var c = document.createElement("canvas");
      w = Math.floor(w / 2); h = Math.floor(h / 2); c.width = w; c.height = h;
      var cx = c.getContext("2d"); cx.imageSmoothingQuality = "high"; cx.drawImage(src, 0, 0, w, h); src = c;
    }
    mosaic = document.createElement("canvas"); mosaic.width = cols; mosaic.height = rows;
    var mx = mosaic.getContext("2d"); mx.imageSmoothingQuality = "high"; mx.drawImage(src, 0, 0, cols, rows);
  }

  function setup() {
    var r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    CW = canvas.width; CH = canvas.height;
    var tilePx = Math.max(13, Math.round(r.width / 30));            // ~30 tiles across
    cols = Math.max(8, Math.round(r.width / tilePx)); rows = Math.max(8, Math.round(r.height / tilePx));
    cw = CW / cols; ch = CH / rows;
    ctx = canvas.getContext("2d");
    buildMosaic();
    tiles = [];
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var x0 = Math.round(i * cw), x1 = Math.round((i + 1) * cw), y0 = Math.round(j * ch), y1 = Math.round((j + 1) * ch);
      tiles.push({ c: i, r: j, x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2,
        sx: x0 * NW / CW, sy: y0 * NH / CH, sw: (x1 - x0) * NW / CW, sh: (y1 - y0) * NH / CH, busy: false, last: -1e9 });
    }
    anims = [];
    return true;
  }

  /* ---- drawing ---------------------------------------------------------- */
  function drawRest(t) {
    // The full image clipped to the tile: pixel-identical to a single draw, so no seams.
    ctx.save(); ctx.beginPath(); ctx.rect(t.x, t.y, t.w, t.h); ctx.clip();
    ctx.clearRect(t.x, t.y, t.w, t.h);
    ctx.drawImage(img, 0, 0, CW, CH);
    ctx.restore();
  }
  function drawTile(t, mode, p) {
    var sx, mix, shade;
    if (mode === "flip") { var a = ease(p) * Math.PI; sx = Math.abs(Math.cos(a)); mix = Math.pow(Math.sin(a), 1.3); shade = 0.16 * Math.sin(a); }
    else { sx = easeOut(p); mix = 1 - p; shade = 0; }               // "in": pixel colour resolves to the photo
    ctx.save(); ctx.beginPath(); ctx.rect(t.x, t.y, t.w, t.h); ctx.clip();
    ctx.clearRect(t.x, t.y, t.w, t.h);
    if (sx > 0.02) {
      if (sx < 1) { ctx.translate(t.cx, t.cy); ctx.scale(sx, 1); ctx.translate(-t.cx, -t.cy); }
      ctx.drawImage(img, t.sx, t.sy, t.sw, t.sh, t.x, t.y, t.w, t.h);
      if (mix > 0.01) { ctx.imageSmoothingEnabled = false; ctx.globalAlpha = mix; ctx.drawImage(mosaic, t.c, t.r, 1, 1, t.x, t.y, t.w, t.h); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; }
      if (shade > 0.01) { ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = "rgba(23,23,23," + shade.toFixed(3) + ")"; ctx.fillRect(t.x, t.y, t.w, t.h); }
    }
    ctx.restore();
  }

  /* ---- animation loop --------------------------------------------------- */
  function schedule(t, delay, mode) {
    if (t.busy) return;
    t.busy = true;
    anims.push({ t: t, start: now() + delay, dur: mode === "in" ? 520 : 640, mode: mode });
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    var n = now(), keep = [];
    for (var i = 0; i < anims.length; i++) {
      var a = anims[i];
      if (n < a.start) { keep.push(a); continue; }
      var p = (n - a.start) / a.dur;
      if (p >= 1) { drawRest(a.t); a.t.busy = false; a.t.last = n; }
      else { drawTile(a.t, a.mode, p); keep.push(a); }
    }
    anims = keep;
    raf = anims.length ? requestAnimationFrame(tick) : 0;
  }

  function ripple(x, y, R, strength) {
    var c0 = Math.max(0, Math.floor((x - R) / cw)), c1 = Math.min(cols - 1, Math.floor((x + R) / cw));
    var r0 = Math.max(0, Math.floor((y - R) / ch)), r1 = Math.min(rows - 1, Math.floor((y + R) / ch));
    var n = now();
    for (var j = r0; j <= r1; j++) for (var i = c0; i <= c1; i++) {
      var t = tiles[j * cols + i];
      var d = Math.sqrt((t.cx - x) * (t.cx - x) + (t.cy - y) * (t.cy - y));
      if (d <= R && !t.busy && n - t.last > 320) schedule(t, (d / R) * strength + Math.random() * 45, "flip");
    }
  }

  /* ---- intro, hint, interaction ----------------------------------------- */
  function hint(on) { stage.classList.toggle("hint-on", on); }
  function intro() {
    var maxDelay = 0;
    tiles.forEach(function (t) {
      var d = t.c * 9 + (rows - t.r) * 13 + Math.random() * 180;          // sweeps up from the bottom-left
      if (d > maxDelay) maxDelay = d;
      schedule(t, d, "in");
    });
    setTimeout(function () {
      entered = true;
      if (!interacted) {
        // one gentle diagonal wave, so the effect is discoverable on mouse and touch alike
        tiles.forEach(function (t) { schedule(t, (t.c + t.r) * 16, "flip"); });
        hint(true); hintTimer = setTimeout(function () { hint(false); }, 5200);
      }
    }, maxDelay + 520 + 500);
  }
  function onMove(e) {
    if (!entered) return;
    if (!interacted) { interacted = true; hint(false); clearTimeout(hintTimer); }
    var r = stage.getBoundingClientRect();
    var x = (e.clientX - r.left) * (CW / r.width), y = (e.clientY - r.top) * (CH / r.height);
    ripple(x, y, Math.max(64, r.width * 0.13) * dpr, 130);
  }
  function onDown(e) {
    if (!entered) return;
    interacted = true; hint(false); clearTimeout(hintTimer);
    var r = stage.getBoundingClientRect();
    var x = (e.clientX - r.left) * (CW / r.width), y = (e.clientY - r.top) * (CH / r.height);
    ripple(x, y, Math.max(90, r.width * 0.2) * dpr, 220);
  }

  /* ---- start / resize --------------------------------------------------- */
  function start() {
    try {
      NW = img.naturalWidth; NH = img.naturalHeight;
      if (!NW || !NH) { giveUp(); return; }
      stage.style.aspectRatio = NW + " / " + NH;
      if (!setup()) { giveUp(); return; }
      if (coarse) { var h = document.createElement("span"); h.className = "portrait__hint"; h.textContent = "Touch the photo"; stage.appendChild(h); }
      else { var h2 = document.createElement("span"); h2.className = "portrait__hint"; h2.textContent = "Move across the photo"; stage.appendChild(h2); }
      clearTimeout(window.__tilesTimer);
      stage.addEventListener("pointermove", onMove, { passive: true });
      stage.addEventListener("pointerdown", onDown, { passive: true });
      setTimeout(intro, 450);

      var rt = 0, lastW = stage.getBoundingClientRect().width;
      if ("ResizeObserver" in window) new ResizeObserver(function () {
        clearTimeout(rt);
        rt = setTimeout(function () {
          var w = stage.getBoundingClientRect().width;
          if (Math.abs(w - lastW) < 2) return;
          lastW = w; cancelAnimationFrame(raf); raf = 0;
          if (setup()) { entered = true; tiles.forEach(drawRest); }
        }, 160);
      }).observe(stage);
    } catch (err) {
      giveUp();
      if (window.console) console.warn("portrait tiles disabled:", err);
    }
  }
  if (img.complete && img.naturalWidth) start(); else { img.addEventListener("load", start, { once: true }); img.addEventListener("error", giveUp, { once: true }); }
})();
