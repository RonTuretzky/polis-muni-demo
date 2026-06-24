# Polis — Municipal Bonds, Direct (mock demo)

A **non-functional frontend mock** of an issuer-as-a-service platform for municipal bonds, plus a BondLink-style investor-relations / disclosure surface. No backend, **no blockchain**, no real money — everything is fictional and stored in your browser's `localStorage`.

Built to demo the product vision behind the muni-bond-tokenization research: let a municipality issue bonds **directly to its residents**, collapsing the underwriter / paying-agent / back-office middle, with **programmable, transparent use-of-proceeds**.

## Run it

It's a static site with **no build step**. Either:

```bash
# option A: just open the file
open index.html

# option B: serve it (recommended — hash routing + clipboard behave best over http)
python3 -m http.server 8080   # then visit http://localhost:8080
```

## What's in it

**Investor Marketplace (BondLink-style)**
- Browse open / funded offerings, issuer profiles, a deal calendar.
- Offering detail: maturities table, tax-equivalent yields, **use-of-proceeds** breakdown, document library (POS, indenture, continuing disclosure).
- Issuer microsites: about, financing team, issuance history, IR email signup.
- Mock **KYC / accredited-investor** gate.
- **Invest** flow with atomic **delivery-versus-payment (T+0)** framing; pay with mock USDC or ACH.
- **Portfolio**: holdings, annual tax-exempt coupon, **redeem at par** for matured tranches.

**Issuer Studio**
- Standardized issuance form: instrument, rating, target, minimum, **maturities editor**, **use-of-proceeds editor** → publishes a new (mock) offering you can immediately invest in.

**Issuer Dashboard**
- Raised / disbursed / available stats.
- **Programmable use-of-proceeds guard**: request a disbursement against an authorized category (approved + logged) or an unauthorized one like "payroll" (blocked by the mock smart-contract guard).

## Files
- `index.html` — app shell
- `styles.css` — design system (matches the research deck)
- `data.js` — mock issuers/offerings + `localStorage` state helpers
- `app.js` — hash router, views, and all mock interactions

## Reset
Clear it from the browser console: `localStorage.removeItem('polisDemoState_v1')` and reload. (Issuer-created offerings and holdings are stored there.)

> This is a demo artifact. It is not an offer to sell securities and implements no real financial, legal, or settlement logic.
