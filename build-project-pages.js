#!/usr/bin/env node
/* Generates project/<slug>.html shells from js/projects-data.js.
   Nav, footer and icon sprite are taken from index.html so they stay in sync.
   Run from the project root:  node tools/build-project-pages.js
   You only need this if you edit the nav/footer in index.html or add/rename a project.
   Editing text and image paths in js/projects-data.js needs NO build step. */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const PROJECTS = require(path.join(root, "js", "projects-data.js"));
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");

const grab = (name) => {
  const m = index.match(new RegExp(`<!-- ${name}:START -->([\\s\\S]*?)<!-- ${name}:END -->`));
  if (!m) throw new Error("Marker not found in index.html: " + name);
  return m[1];
};
const toSub = (html) => html
  .replace(/href="#([a-z]+)"/g, 'href="../index.html#$1"')
  .replace(/src="assets\//g, 'src="../assets/');

const sprite = grab("SPRITE");
const header = toSub(grab("HEADER"));
const footer = toSub(grab("FOOTER"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

fs.mkdirSync(path.join(root, "project"), { recursive: true });
PROJECTS.forEach((p) => {
  const title = `${p.title} — ${p.tagline.replace(/\.$/, "")} | Sanad Khader`;
  const desc = `${p.title}: ${p.tagline} ${p.notice ? p.notice + " " : ""}${p.categoryLabel} by Sanad Khader, designer and creative professional in the UAE.`;
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#f5f5f2">
  <meta name="color-scheme" content="light">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Sanad Khader">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <!-- Use an absolute URL here once your domain is known (see README). -->
  <meta property="og:image" content="../assets/icons/og-cover.png">
  <meta name="twitter:card" content="summary_large_image">
  <!-- Transparent logo icons. Browsers that support it use the light-coloured logo on dark tab bars. -->
  <link rel="icon" type="image/png" sizes="32x32" href="../assets/icons/favicon-32-dark.png" media="(prefers-color-scheme: dark)">
  <link rel="icon" type="image/png" sizes="192x192" href="../assets/icons/favicon-192-dark.png" media="(prefers-color-scheme: dark)">
  <link rel="icon" type="image/png" sizes="32x32" href="../assets/icons/favicon-32.png" media="(prefers-color-scheme: light)">
  <link rel="icon" type="image/png" sizes="192x192" href="../assets/icons/favicon-192.png" media="(prefers-color-scheme: light)">
  <link rel="apple-touch-icon" href="../assets/icons/apple-touch-icon.png">
  <link rel="stylesheet" href="../css/style.css">
  <script>document.documentElement.classList.add("js");</script>
</head>
<body data-root="../" data-page="project" data-slug="${p.slug}">
<a class="skip-link" href="#main">Skip to content</a>
${sprite}
${header}
<main id="main">
  <div id="project-root">
    <noscript>
      <header class="p-hero"><div class="container">
        <p class="crumbs"><a href="../index.html#works">Works</a> / ${esc(p.categoryLabel)}</p>
        <h1 class="p-hero__title">${esc(p.title)}</h1>
        <p class="lead">${esc(p.tagline)}</p>
        ${p.notice ? `<p class="notice">${esc(p.notice)}</p>` : ""}
        <p class="muted">Case-study details need JavaScript to display.</p>
      </div></header>
    </noscript>
  </div>
</main>
${footer}
<div class="cursor" id="cursor" aria-hidden="true"><div class="cursor__ring"><span class="cursor__label">View Project</span></div><div class="cursor__dot"></div></div>
<script defer src="../js/config.js"></script>
<script defer src="../js/projects-data.js"></script>
<script defer src="../js/lib.js"></script>
<script defer src="../js/case-study.js"></script>
<script defer src="../js/main.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(root, "project", `${p.slug}.html`), html);
  console.log("wrote project/" + p.slug + ".html");
});
