# Smart Finds on the page rules (docs/design/page-rules.md)

`before/` = main (production), `after/` = this branch, at 1440 and 390; `index.html` shows them side by side.

- Hero: eyebrow, H1 "Smart Finds" in two lines, one sentence; the editor's note is the quote card on the right (the only Fraunces italic on the page).
- The dark pine quote band is gone: the three kit lines are plain chips that anchor to their kit.
- Kit sections: eyebrow ("KIT 01" + persona tag) and an H2 40/700, all in Manrope.
- Product photos sit on cream (#FFF9F3), all 3:2, `object-fit: contain` (white photos blend in with `mix-blend-multiply`); icon-only products keep their sand icon panel.
- Product cards (page and the strip on /hoteles) are one component (`ProductTile`): white, 1px sage border, radius 12, and the link reads "Ver en Amazon ↗" (the store comes from the product's `where`; the hero card used to say "Ver en Amazon" for every store).
- Order at the end: newsletter, then the closing block "¿Ya tienes el itinerario?" with the page's only dark button.
- Analytics: `events.affiliateClicked` is called with the same surface / category / meta as before (pinned by `tests/smart-finds-migration.test.ts`, exercised by `e2e/smart-finds-migration.spec.ts`).
