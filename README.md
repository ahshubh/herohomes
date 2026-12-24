# Hero Homes at Global Business City

React, TypeScript, Vite and Tailwind. Needs Node 20 or later.

    npm install
    npm run dev       # http://localhost:3010
    npm run build     # type-checks, builds and prerenders to dist/
    npm run preview   # serves dist/ at http://localhost:3011

Upload the contents of `dist/` to any static host.

Before going live:

1. Deploy the enquiry script: [docs/LEADS-SETUP.md](docs/LEADS-SETUP.md)
2. Set `VITE_SITE_URL` in `.env` to the real domain, then rebuild
3. If a vector logo is supplied, set it as `brand.logo` in `src/content.ts`

The map in `src/data/map.ts` is generated from OpenStreetMap by `scripts/build-map.py`.

Scroll scenes use one helper, `useScene` in `src/lib/scroll.ts`. It never runs for visitors who ask for reduced motion, so each scene must also read correctly as a plain page.

The desktop design (1024px and wider) is approved and locked: put phone and tablet changes behind `max-lg:`, `short:` (a phone on its side) or a max-width media query.

All project facts live in `src/content.ts` and the section components.
