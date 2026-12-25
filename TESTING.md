# VÉNTRA Testing Report

## Executed checks

- Production build completed successfully with `npm run build`.
- Development server responded with HTTP 200 for `/`, `/shop`, and `/sitemap.xml`.
- Browser verification loaded the homepage at 1366px.
- Browser verification loaded the shop page at 375px.
- Desktop homepage screenshot: `screenshots/homepage-desktop.png`.
- Mobile shop screenshot: `screenshots/shop-mobile.png`.

## Browser-observed routes

- `/`
- `/shop`

## Known limitations

- Checkout and account flows are explicitly demonstrative and do not send or authenticate real data.
- Newsletter and contact forms validate locally and do not persist or transmit submissions.
- Cart and wishlist persist in browser local storage only.
- Product inventory, ratings and commercial offers are illustrative.
