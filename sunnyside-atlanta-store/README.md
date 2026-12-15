# Sunnyside Atlanta RP store

Full step-by-step setup (Tebex token, GoDaddy domain, going live): open HOW-TO-INSTALL.html that came with this folder.

A static Tebex Headless storefront: plain HTML, CSS and JavaScript, no build step. Packages, prices,
categories, basket, FiveM sign-in, coupons and checkout all come live from your Tebex store.

## 1. Connect your Tebex store
Open `assets/config.js` and set:
- `tebexToken`: your Tebex **public** token from creator.tebex.io/developers/api-keys (never the private key).
- `tebexDomain`: your normal Tebex webstore address (fallback link only).
- `cfxJoin`: the code after `cfx.re/join/` to show the "Join the city" buttons and the F8 connect line.

Until the token is set, the shop shows "Packages are coming soon".

Everything else (Discord invite, sale line in the top bar, Christmas theme, hidden categories) is in the same file.

## 2. In Tebex
- Give each package an image (square works best) and a description. Both show on the site.
- Packages set to "subscription" show "/ month" and a Monthly tag.
- Add your site address under Webstore > Settings so Tebex allows the FiveM sign-in to return to it.

## 3. Put it online
Any static host works. Examples:
- Vercel: `npx vercel --prod` in this folder (vercel.json is included).
- Cloudflare Pages / Netlify: upload this folder as-is.

The site must be served over https from a real domain or subdomain (for example store.yourserver.com).

## Run it locally
```
npx serve -l 5176 .
```
