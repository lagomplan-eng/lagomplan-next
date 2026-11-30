# /experiencias and /hoteles on the home-based foundation

`before/` = main, `after/` = this branch, at 1440 and 390, for the two pages and for one-destination states; `after/*-sheet-390.jpg` is the new mobile filter sheet. `index.html` shows everything.

Designed per : split hero with the featured destination illustration, one light filter row (search + main chips + "Filtros (n)", which opens the bottom sheet with the other groups on desktop too), lists grouped by destination (72px thumbnail, eyebrow "<Región> · N", H2 28/700, "Ver la guía →"), compact white cards with text-link actions, and one closing block. Destinations stay in guide order, items in their guide order.

Page heights (px), main to branch: Experiencias 13,743 to 17,466 (1440) and 34,675 to 31,883 (390); Hoteles 27,936 to 25,494 and 72,930 to 60,953.

GA4: the same interaction script (filters set and cleared, destination search, book, guide, planner clicks) was run on main and on this branch at 1440 and 390 with `window.gtag` stubbed: the captured events and params are identical, in the same order (the book links, guide links, planner link, search and every filter, 1440 and 390; Stay22 blocked so hotel clicks reach GA).

The comparison also clicks an experience (40th) and a hotel (91st) deep in the list: the `position` reported is the same on main and on this branch.
