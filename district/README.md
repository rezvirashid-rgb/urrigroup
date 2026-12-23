# Urri District: 3D website prototype

The five Urri pillars are islands; each of the 20 companies has a building.
**Urri Travels is the finished showcase.** The other 19 have first-pass
buildings without their signature animations. Not ready for launch: no contact
form, HubSpot or Brevo yet (links open an email), and search engines are blocked.

## Run it

    npm install
    npm run dev        # http://localhost:4321

`npm run build` writes the finished site to `dist/`. `npm run typecheck` checks the code.

## Where things are

| File | What it holds |
|---|---|
| `../src/data/companies.php` | Company list (shared with the current site). Run `npm run roster` after editing |
| `src/scene/travels.tsx` | The Urri Travels airport and its four service scenes |
| `src/scene/buildings.ts` | The other 19 buildings |
| `src/scene/world.ts`, `layout.ts` | Sky, water, islands, roads, positions |
| `src/scene/District.tsx` | Camera, name tags, quality levels |
| `src/ui/App.tsx` | Panels, search, navigation |
| `src/scripts/boot.ts` | Decides who gets 3D, and loads it after the page |

## Useful links

- `/#district/urri-travels` opens a building directly
- `/?view=2d` shows the version without 3D
- `/?quality=high` or `/?quality=low` locks the quality level

Frame rate has not been measured on real phones. Quality steps down
automatically if frames get slow.
