# Page Design (Sketch)

Concept: A book catalog page similar to an online store listing, but for a personal home library.
Header with site title, filters below, then a grid of book cards.

## Colors

- Dark blue for header — #1b2440
- Light page background (paper-like) — #f6f1e4
- Accent color (buttons, heart, card border) — orange #c77d2e
- White for cards — #ffffff

## Fonts

- Headings — Georgia (serif, book-like appearance)
- Other text — system default (Segoe UI / Arial)

## Page Layout

```
--------------------------------------------------
| My Library                  Favorites: 0       |
--------------------------------------------------
| [search...]   [genre v]   [sort v]              |
| [ ] favorites only                              |
--------------------------------------------------
| Found: N books                                   |
|  ______     ______     ______                    |
| |card-1|   |card-2|   |card-3|   ...             |
| |______|   |______|   |______|                   |
--------------------------------------------------
| © educational project                           |
--------------------------------------------------
```

Book card: colored block instead of cover at the top, title, author,
genre/year, rating and heart icon for favorites at the bottom.

On small screens cards stack in a single column instead of multiple.
