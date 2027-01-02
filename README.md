# Nakshatra

**Astrology that shows its reasoning.**

Explainable Vedic astrology web demo — every answer shows its chain:
Graha → Nakshatra → Bhava → Rule → Verse → Answer, instead of a black-box prediction.

**Live:** https://nakshatraastrology.vercel.app/

## Features

- **Explainable kundli demo** — birth date, time and city compute sidereal graha positions (Lahiri ayanamsha), lagna, Moon nakshatra/pada and Vimshottari dasha balance; unknown birth time shows a warning instead of silently guessing.
- **Cited marriage / career answers** — the computed 7th / 10th lord placement fires a real classical rule, quoted with book and verse.
- **6-step reasoning chain** — clickable steps showing the computed values behind the answer.
- **Rule explorer** — all 110 marriage/career rules with search and filters (area, result, use flag, book).
- **Graha explorer** — tap a graha for its significations and its position in your chart.
- **Prediction diary** — save predictions on-device and check them later; a differentiator versus apps with no prediction tracking.
- **Price-cap widget** — illustrative per-question pricing with a monthly cap, price shown first.

## Stack

- Next.js 15 + React 19
- Three.js (hero sky with hairline zodiac ring; graha orbit with procedural planet textures, scroll-tied camera)
- Light-first design: warm ivory with marigold / peacock teal / terracotta / kumkum sections, dark graha chapter only; Fraunces display, Instrument Sans body
- Surya deity intro (under 2.2s, once per session, skippable, reduced-motion safe) + IntersectionObserver reveals
- Lenis smooth scroll
- Deployed on Vercel

Proposed production backend (not in this demo): FastAPI + PostgreSQL/pgvector + Swiss Ephemeris (Lahiri) + a custom nakshatra/dasha/matching engine, with one LLM behind an interface that only explains — code calculates, AI explains.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

Production build:

```bash
npm run build
npm start
```

## Honesty notes

- Chart positions use astronomical approximations and are labelled as such on-page; Mercury/Venus mean longitudes can be off by several degrees. Production should use Swiss Ephemeris — note its AGPL vs professional licence decision must be made before public launch.
- The 110 rules are researched and cited, but **none is astrologer-approved yet** — all are still "to check". Doshas without a verified classical verse (e.g. Manglik, Kaal Sarp) are deliberately excluded.
- Pricing shown is illustrative. This is a demo, not medical, financial or life advice.
