# Daddy's Martabak website

Zero-build static site (plain HTML/CSS/JS) modelled on myhomefood.nz's layout: announcement bar, sticky header with cart, hero, "By Type" category tiles, filterable catalogue, order flow, FAQ and footer.

## Edit content
Everything lives in **`menu-data.js`**: business details (`SITE`), categories, menu items (`MENU`: name, desc, price in NZD, tag), how-to-order steps and FAQ. Items marked `verified: true` were seen in public posts; **prices, hours, payment info, email/phone/WhatsApp are placeholders** — update them. Empty contact fields are hidden.

Logo: `assets/logo.jpg` (shown in header/favicon; falls back to a text wordmark if missing).

## Ordering flow
Customers build an order, then "Send order on Instagram" copies the order text and opens the Instagram DM (`ig.me/m/daddys.martabaknz`). Set `whatsapp` in `menu-data.js` to also show a WhatsApp button.

## Run locally
`python3 -m http.server 8000` then open http://localhost:8000

## Deploy
- **GitHub Pages:** repo Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`.
- **Netlify:** import repo, build command empty, publish directory `.`
- **Render:** New → Static Site, build command empty, publish directory `.`
