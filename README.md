# Where the Lily's Grow

The shop website. Plain HTML, CSS and JavaScript, with no build step.

## Editing items and photos (the easy way)

Use **Pages CMS** at <https://app.pagescms.org>. It's a free editor for this repo:

- **Items for sale**: add, edit or hide items, set prices, sizes and colors, and upload photos.
- **Shop settings**: email, shipping price, and which season is switched on.

Saving in Pages CMS updates the live site about a minute later.

Photo tips:
- Square photos look best, since the shop shows them in squares.
- The first photo is the one shown in the shop grid.
- A color can have its own photo. It's shown when a buyer picks that color.

## Files

| File | What it is |
|---|---|
| `content/products.json` | Every item. Pages CMS edits this file. |
| `content/shop.json` | Shop name, email, shipping and the current season. |
| `content/about.json` | The About page: photo, the line under it, and the story. |
| `content/reviews.json` | Reviews. Only ones marked "Show on the site" appear. |
| `images/` | Uploaded photos. |
| `.pages.yml` | Decides which fields the Pages CMS editor shows. |
| `assets/` | Styling (`style.css`), page logic (`site.js`) and placeholder pictures (`mockups.js`). |

An item with no photos gets a drawn placeholder from its **Placeholder picture** setting.

## Payments

Each item has a **Payment link** field. Paste a Stripe Payment Link there and the button becomes "Buy now".
When the field is blank, the button opens an email to the shop with the buyer's choices filled in.

## Previewing on your own computer

```
python -m http.server 8000
```

Then open <http://localhost:8000>. Opening the HTML files directly doesn't work, because the pages load their items from `content/`.
