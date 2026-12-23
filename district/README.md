# Urri District: 3D website prototype

The five Urri pillars are islands; each of the 20 companies has a building.
**Five are finished, each with four live scenes:** Travels, International,
Sourcing, Consultancy and Media. The other 15 have first-pass buildings. Not ready for launch: no contact
form, HubSpot or Brevo yet (links open an email), and search engines are blocked.

## Run it

    npm install
    npm run dev        # http://localhost:4321

`npm run build` writes the finished site to `dist/`. `npm run typecheck` checks the code.

## Where things are

| File | What it holds |
|---|---|
| `../src/data/companies.php` | Company list (shared with the current site). Run `npm run roster` after editing |
| `src/scene/showcases/` | The finished buildings, one file each. `index.ts` sets their camera views |
| `src/data/scenes.ts` | Scene names and text shown on the buttons |
| `src/scene/buildings.ts` | The other 15 buildings |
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
