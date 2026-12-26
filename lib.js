/* Shared helpers (no dependencies). Exposes window.SK. */
(function () {
  "use strict";
  var ROOT = document.body.getAttribute("data-root") || ""; // "" on index, "../" on /project/
  function h(tag, attrs, kids) {
    var node = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === false || v == null) return;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v === true ? "" : v);
    });
    (kids || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }
  function icon(id) {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    var use = document.createElementNS(NS, "use");
    use.setAttribute("href", "#" + id);
    svg.appendChild(use);
    return svg;
  }
  function assetPath(p) { return p ? ROOT + p : null; }
  function ratioLabel(r) { return String(r || "").replace("/", ":"); }
  function placeholder(o) {
    return h("div", { class: "ph" + (o.small ? " ph--sm" : ""), role: "img", "aria-label": o.aria || "Image placeholder" }, [
      h("div", { class: "ph__top" }, [h("span", { text: o.top || "" }), h("span", { text: o.topRight || "" })]),
      h("div", {}, [
        o.name ? h("div", { class: "ph__name", text: o.name }) : null,
        h("div", { class: "ph__label", style: "margin-top:12px", text: o.label })
      ])
    ]);
  }
  window.SK = { ROOT: ROOT, h: h, icon: icon, assetPath: assetPath, ratioLabel: ratioLabel, placeholder: placeholder,
    reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    finePointer: window.matchMedia("(hover: hover) and (pointer: fine)").matches };
})();
