/* ==========================================================================
   Project page renderer — title, cover, then the project's images in order.
   Configure images in js/projects-data.js (see the instructions at the top of it).
   ========================================================================== */
(function () {
  "use strict";
  var SK = window.SK, h = SK.h, icon = SK.icon;

  function resolve(project, src) {
    // "01.jpg" → assets/projects/<slug>/01.jpg ; anything with a "/" is used as written.
    return src.indexOf("/") === -1 ? "assets/projects/" + project.slug + "/" + src : src;
  }
  function normalise(item) { return typeof item === "string" ? { src: item } : item; }

  function figure(project, it, n, half) {
    var fig = h("figure", { class: "p-img reveal" + (half ? " p-img--half" : "") });
    var frame = h("div", { class: "p-img__frame", style: "aspect-ratio:16 / 10" });
    var im = h("img", {
      src: SK.assetPath(resolve(project, it.src)),
      alt: it.alt || (project.title + " — image " + n),
      loading: n <= 2 ? "eager" : "lazy", decoding: "async"
    });
    // Once the real size is known, the frame takes the image's own shape: nothing is cropped or stretched.
    im.addEventListener("load", function () {
      if (im.naturalWidth) frame.style.aspectRatio = im.naturalWidth + " / " + im.naturalHeight;
      frame.classList.add("is-loaded");
    });
    im.addEventListener("error", function () {
      frame.classList.add("is-missing"); im.remove();
      frame.appendChild(h("span", { class: "p-img__missing", text: "Image not found — check the file name: " + it.src }));
    });
    frame.appendChild(im);
    fig.appendChild(frame);
    if (it.caption) fig.appendChild(h("figcaption", { class: "cap", text: it.caption }));
    return fig;
  }

  function render(p, rootEl, ctx) {
    var PROJECTS = ctx.projects, idx = ctx.index;

    var meta = h("dl", { class: "p-meta" }, [
      h("div", {}, [h("dt", { text: "Category" }), h("dd", { text: p.categoryLabel })]),
      h("div", {}, [h("dt", { text: "Project" }), h("dd", { text: p.number + " / " + String(PROJECTS.length).padStart(2, "0") })])
    ]);
    (p.meta || []).forEach(function (m) { meta.appendChild(h("div", {}, [h("dt", { text: m.label }), h("dd", { text: m.value })])); });

    rootEl.appendChild(h("header", { class: "p-hero" }, [
      h("div", { class: "container" }, [
        h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, [
          h("a", { href: SK.ROOT + "index.html#works" }, [icon("i-arrow-left"), "Works"]),
          h("span", { "aria-hidden": "true", text: "/" }),
          h("span", { text: p.categoryLabel })
        ]),
        h("h1", { class: "p-hero__title", text: p.title }),
        h("div", { class: "p-hero__sub" }, [h("p", { class: "lead", text: p.tagline })]),
        p.intro ? h("p", { class: "p-intro", text: p.intro }) : null,
        p.notice ? h("div", { class: "notice", role: "note" }, [icon("i-info"), h("p", {}, [h("strong", { text: "Independent concept. " }), "This is not an officially commissioned or affiliated Air India product."])]) : null,
        meta
      ])
    ]));

    // Cover
    var c = p.cover;
    var coverFrame = h("div", { class: "p-img__frame p-img__frame--cover", style: "aspect-ratio:4 / 3" });
    if (c.src) coverFrame.appendChild(h("img", { src: SK.assetPath(c.src), alt: c.alt || p.title, decoding: "async", fetchpriority: "high" }));
    rootEl.appendChild(h("div", { class: "container p-cover" }, [h("div", { class: "p-img p-img--cover" }, [coverFrame])]));

    // The reel: the project's images, in the order listed
    var list = (p.images || []).map(normalise);
    var reel = h("div", { class: "container p-reel" });
    if (!list.length) {
      reel.appendChild(h("div", { class: "p-img" }, [h("div", { class: "p-img__frame", style: "aspect-ratio:16 / 9" }, [
        SK.placeholder({ top: p.title, topRight: p.number, label: "Project images go here · add them in js/projects-data.js", aria: "Project images placeholder" })
      ])]));
    } else {
      var n = 0;
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        if (it.half && list[i + 1] && list[i + 1].half) {
          reel.appendChild(h("div", { class: "p-row" }, [figure(p, it, ++n, true), figure(p, list[i + 1], ++n, true)]));
          i++;
        } else {
          reel.appendChild(figure(p, it, ++n, false));
        }
      }
    }
    rootEl.appendChild(reel);

    var prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
    var next = PROJECTS[(idx + 1) % PROJECTS.length];
    rootEl.appendChild(h("nav", { class: "p-nav", "aria-label": "More projects" }, [
      h("a", { href: prev.slug + ".html", rel: "prev" }, [h("small", {}, [icon("i-arrow-left"), "Previous · " + prev.number]), h("strong", { text: prev.title })]),
      h("a", { href: next.slug + ".html", rel: "next" }, [h("small", {}, ["Next · " + next.number, icon("i-arrow")]), h("strong", { text: next.title })])
    ]));
  }

  window.CaseStudy = { render: render };
})();
