# SUBGRID

Free Tech House & Ableton Live 12 producer toolkit for club records.

## What it does

- BPM, delay, reverb, and sidechain calculator with Ableton Live 12 copy values
- Kick and sub-bass key / frequency map
- Arrangement blueprints with Ableton locator export
- Club-readiness mixdown checklist
- Gear wall with click tracking
- `/links` hub for tools, packs, music, and socials, with visit and click tracking
- Email waitlist for the rack pack and Pro tier on the Tools page

## Swap affiliate links

Edit `data/affiliates.ts`. Keep each `id` stable. Replace `url` with your affiliate URL. Only `https` links are opened.

## Local development

```bash
npm install
npm run dev
```

Local signups and clicks persist in `.pglite/`. Published hosting uses Postgres via `DATABASE_URL`.

## Owner stats

`GET /api/stats` returns aggregate signup, visit, and click counts. It never returns email addresses, IP addresses, or other personal identifiers.

## Scripts

- `npm run check:math` — timing, key, and arrangement math
- `npm run build` — production build and database migrations
- `npm run lint`
