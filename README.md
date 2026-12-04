# High Street Stack

Portfolio site for High Street Stack: web development, automation and solutions architecture, Milton Keynes. Live at https://highstreetstack.com.

## Work cards and uptime dots

The work cards are written straight into `index.html`. Each card has a `data-project` id.

`data/projects.json` lists the sites the daily uptime check visits (`.github/workflows/ping.yml`). The result goes to `data/status.json`, and a card gets a green dot when its id is marked up there. To add a project: add a card to `index.html` and a row with the same `id` and a `live_url` to `projects.json`.

## Pages and design

- `index.html` is the home page. `pricing/index.html` is the pricing page (the two plans, add-ons, how payment works, pricing FAQ). Both use `styles.css` and `lib/ui.js` (mobile menu and scroll reveal). `/call/` also loads `styles.css`, so keep Part 1 of that file working for it.
- Home and pricing use one designed theme with light and dark sections. `/call/` keeps its light/dark theme.
- Content shows without JavaScript and with reduced motion: the reveal and mock animations only run when `<html>` has the `js` class.
- Concept pieces must carry a `.concept-label`. For a redesign of a real business's site use exactly `Concept redesign — not a client`.
- Prices: the one-off "from" figure is a placeholder. Every place it shows has a `<!-- PRICE-TBC -->` comment next to it (`grep -rn PRICE-TBC index.html pricing/`). Wording that waits on the owner's terms is marked `<!-- TERMS-TBC -->`.
- FAQ: the `FAQPage` JSON-LD in each page's `<head>` is generated from the visible `<details class="qa">` items. After editing a question or answer run `node scripts/faq-jsonld.mjs`; `npm test` fails if they differ.

## Run locally

```
npm test        # unit tests
npm run validate
npm run serve   # http://localhost:8080
```

## Enquiry form

The form posts to `ENQUIRY_URL`, which lives in `lib/config.js` (shared with `/call/`). See `apps-script/README.md` for the receiver.
