# Urri District: 3D website prototype

The five Urri pillars are islands; each of the 20 companies has a building.
All 20 are animated, with two to four live scenes each. Companies that aren't
open yet are labelled as previews. Search engines are blocked until launch.

## Run it

    npm install
    npm run dev        # http://localhost:4321

`npm run build` writes the finished site to `dist/`. `npm run typecheck` checks the code.

## Where things are

| File | What it holds |
|---|---|
| `../src/data/companies.php` | Company list (shared with the current site). Run `npm run roster` after editing |
| `src/scene/showcases/` | The buildings, grouped by industry. `define.tsx` is the shared pattern. `index.ts` sets their camera views |
| `src/data/scenes.ts` | Scene names and text shown on the buttons |
| `src/scene/buildings.ts` | The other 15 buildings |
| `src/scene/world.ts`, `layout.ts` | Sky, water, islands, roads, positions |
| `src/scene/District.tsx` | Camera, name tags, quality levels |
| `src/ui/App.tsx` | Panels, search, navigation |
| `src/scripts/forms.ts` | Sends the contact and newsletter forms |
| `server/` | The forms service: saves messages, then sends email, HubSpot and Brevo |
| `src/scripts/boot.ts` | Decides who gets 3D, and loads it after the page |

## Useful links

- `/#district/urri-travels` opens a building directly
- `/?view=2d` shows the version without 3D
- `/?quality=high` or `/?quality=low` locks the quality level

Frame rate has not been measured on real phones. Quality steps down
automatically if frames get slow.

## The forms service (`server/`)

A small Node.js service with PostgreSQL. Every message is saved first and the
visitor is thanked straight away. Email, HubSpot and Brevo follow in the
background and are retried for about two days if something is down. With no keys
set, messages simply wait and are sent once you add them.

    cd server && npm install
    cp .env.example .env            # then fill it in, on the server only
    node --env-file=.env src/main.ts

Never put keys in chat, email or Git.

| Setting | Where to get it |
|---|---|
| `HUBSPOT_TOKEN` | HubSpot private app with read and write access to contacts and deals (see `../CRM-SETUP.md`, part 1.2) |
| `BREVO_API_KEY`, `BREVO_LIST_ID` | Brevo API key, and the number of your subscriber list |
| `BREVO_DOI_TEMPLATE_ID` | Recommended. A Brevo double opt-in template, so nobody can sign up someone else |
| `SMTP_*` | The mailbox that sends you notifications |

- See what hasn't been delivered, and try it again: `node --env-file=.env src/retry.ts`
- Run the tests against an empty throwaway database:
  `TEST_DATABASE_URL=postgres://…/urri_test npm test`
- Limits per visitor: 5 messages an hour, 20 seconds apart (`LIMIT_PER_HOUR`, `LIMIT_GAP_SECONDS`).
- The site sets no cookies. HubSpot's tracking script is left out on purpose:
  it would need cookies and looser security rules.
