# Page rules

Rules for every page. Home is the reference and is unchanged; these extend it to catalog and landing pages.
Components: `components/design/*` (the specimen is `/dev/design`). Tokens: `app/globals.css :root`.

## 1. Hero (all catalog / landing pages): `PageHero`

Split layout, like home.

| Side | Content |
|---|---|
| Left | Eyebrow (12px / 600 / 0.12em, uppercase, `sage-text`) · H1 60px / 700 / -1.5px in two lines · one sentence of body (16px / 1.7) · optional outline button |
| Right | One object, 520px: an illustration, a form, or a quote card |

## 2. Buttons and links

- One dark (pine, filled) button per page section, at most.
- Card actions are bold pine text links ("Ver disponibilidad ↗"), never filled buttons: `TextLink`.
- A link whose visible text is not descriptive on its own gets an `aria-label` that starts with the visible text
  ("Ver disponibilidad de <experiencia> en GetYourGuide").

## 3. Type

- Manrope for everything.
- Fraunces italic only for quotes.
- No text smaller than 12px.

## 4. Imagery

- Destination illustrations are the hero imagery.
- Product photos sit on cream (`#FFF9F3`) with the same aspect and `object-fit: contain`.

## 5. Lists grouped by destination (experiences, hotels)

- Filters: one light row: search + the main chips + a "Filtros (n)" outline button that opens the bottom sheet with the
  other groups, on desktop too. No boxed panel (`FilterPanel variant="row"`).
- Group header (`DestinationGroupHeader`): 72px illustration thumbnail, eyebrow "<Región> · N items", H2 28px / 700,
  "Ver la guía →" link on the right.
- Compact card (`CatalogItem`): white, 1px sage border, radius 12, padding 20; title 18 / 700, 2-line description, tags as plain
  sage text ("Familia · Aventura"), one text link as the action.

## 6. Closing block (`ClosingBlock`)

Every page ends with one closing block: white card, H2 28px / 700, one sentence, one dark button.
