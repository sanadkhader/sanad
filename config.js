/* ==========================================================================
   SITE CONFIG — edit this file to connect the form and add your photos.

   FORMSPREE_ENDPOINT
   Replace the placeholder with your Formspree form URL, e.g.
       https://formspree.io/f/abcdwxyz
   (See README.md → "Connecting the contact form".)
   Until a real endpoint is set, the form validates input but will NOT send, and it tells
   the visitor honestly that it is not connected. The endpoint is a public URL, not a secret.

   HERO_PORTRAIT
   The photo on the right of the hero. It should be a PNG/WebP with a TRANSPARENT background
   (person only). The shipped file is assets/portrait/sanad-cutout.webp. To change the photo,
   drop a new transparent file into assets/portrait/ and change the path below. The pixel-flip
   animation adapts to its size and shape automatically.

   CARTOON_PORTRAIT
   Path to your cartoon avatar, e.g. "assets/portrait/cartoon.png" (square, transparent or
   solid background). Leave null to show the labelled placeholder.
   ========================================================================== */
window.SITE_CONFIG = {
  FORMSPREE_ENDPOINT: "[FORMSPREE_ENDPOINT]",
  CONTACT_EMAIL: "sanadsanu02@gmail.com",

  HERO_PORTRAIT: "assets/portrait/sanad-cutout.webp",

  CARTOON_PORTRAIT: null
};
