/* ==========================================================================
   PROJECT DATA — the single source of truth for all seven projects.

   Each project page shows: the title, the tagline, the cover image, then your
   images one after another, like a scrolling reel. No section titles, no numbers.

   ---------------------------------------------------------------------------
   HOW TO ADD YOUR IMAGES (the whole job)
   ---------------------------------------------------------------------------
   1. Put your image files in the project's folder, e.g.
          assets/projects/emberoak/01.jpg
          assets/projects/emberoak/02.jpg
   2. List their names, in the order you want them shown, in that project's
      `images: [ ... ]` below:
          images: ["01.jpg", "02.jpg", "03.jpg"],
      A plain name is looked up in the project's own folder. (A path that contains a "/"
      is used as written, from the site root.)
   3. Save. That's it — each image is shown full width, in the order you listed.

   OPTIONAL EXTRAS (only when you want them)
   -----------------------------------------
   Instead of a plain name you can write an object:
       { src: "04.jpg", alt: "Packaging mockups" }   // alt text for accessibility
       { src: "05.jpg", half: true },                // two "half" images in a row sit side by side
       { src: "06.jpg", half: true },
       { src: "07.jpg", caption: "Final presentation" }
   `intro: "…"` adds a short paragraph under the title (leave "" for none).
   `meta: [{ label: "Role", value: "UI/UX Designer" }]` adds small facts next to the category.

   Tips: use JPG/WebP, about 2000 px wide. Images are never stretched or cropped.
   ========================================================================== */

(function (root) {
  "use strict";

  const cover = (slug, alt) => ({ src: "assets/projects/" + slug + "/cover.jpg", alt: alt, ratio: "4/3", fit: "cover", label: "Cover" });

  const PROJECTS = [
    {
      slug: "emberoak", number: "01", title: "EmberOak",
      category: "branding", categoryLabel: "Branding & Graphic Design",
      tagline: "A Premium Coffee Brand.",
      short: "Brand identity and visual system for a premium coffee brand.",
      cover: cover("emberoak", "emberoak premium coffee"),
      intro: "", meta: [],
      images: []
    },
    {
      slug: "thrillora", number: "02", title: "Thrillora",
      category: "branding", categoryLabel: "Branding & Graphic Design",
      tagline: "Amusement Parks and Resorts.",
      short: "Brand identity and visual system for amusement parks and resorts.",
      cover: cover("thrillora", "Thrillora amusement parks"),
      intro: "", meta: [],
      images: []
    },
    {
      slug: "bun-and-co", number: "03", title: "Bun & Co",
      category: "branding", categoryLabel: "Branding & Graphic Design",
      tagline: "Burger Shop Franchise.",
      short: "Brand identity and visual system for a burger shop franchise.",
      cover: cover("bun-and-co", "bun and co burger franchise"),
      intro: "", meta: [],
      images: []
    },
    {
      slug: "carry", number: "04", title: "Carry",
      category: "uiux", categoryLabel: "UI/UX & Product Design",
      tagline: "Load Moving & Logistics App.",
      short: "App design for load moving and logistics.",
      cover: cover("carry", "carry load moving & logistics app"),
      intro: "", meta: [],
      images: []
    },
    {
      slug: "air-india-companion", number: "05", title: "Air India Companion",
      category: "uiux", categoryLabel: "UI/UX & Product Design",
      tagline: "Crew App — Independent UI/UX Concept.",
      short: "A crew app, designed as an independent UI/UX concept.",
      notice: "Independent concept. This is not an officially commissioned or affiliated Air India product.",
      cover: cover("air-india-companion", "air india companion crew app"),
      intro: "", meta: [],
      images: []
    },
    {
      slug: "flashdine", number: "06", title: "FlashDine",
      category: "uiux", categoryLabel: "UI/UX & Product Design",
      tagline: "Smart KOT System.",
      short: "Interface design for a smart kitchen order ticket (KOT) system.",
      cover: cover("flashdine", "flashdine KOT System"),
      intro: "", meta: [],
      images: []
    },
    {
      slug: "carryo", number: "07", title: "Carryo",
      category: "uiux", categoryLabel: "UI/UX & Product Design",
      tagline: "B2B UI/UX Design.",
      short: "B2B product and interface design.",
      cover: cover("carryo", "carryo b2b"),
      intro: "", meta: [],
      images: []
    }
  ];

  root.PROJECTS = PROJECTS;
  if (typeof module !== "undefined" && module.exports) module.exports = PROJECTS;
})(typeof window !== "undefined" ? window : globalThis);
