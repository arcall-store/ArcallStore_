# ARCALL STORE

## What's in here

- **`index.html`** — the full premium dashboard, fully interactive and running now
  (open it directly). It uses in-browser state (localStorage) to simulate every
  feature from the brief: login, dashboard stats/charts, WhatsApp pairing flow,
  bot fleet management, products/orders/customers CRUD, 7-slot owner registry,
  analytics, a simulated realtime notification feed, settings tabs, and a QRIS
  checkout screen.
- **`server/`** — an Express + MySQL + JWT + Socket.IO backend scaffold
  (routes, controllers, middleware, a Baileys pairing service skeleton).
- **`database/schema.sql`** — MySQL schema matching the feature list.

## Running the frontend

Just open `index.html` in a browser — no build step needed. Everything (products,
orders, bots, owner slots, notifications) persists in that browser's localStorage.

## Running the real backend (you'll need to do this yourself)

1. `cd server && npm install`
2. Create a MySQL database and run `database/schema.sql` against it.
3. Copy `server/.env.example` to `server/.env` and fill in real values
   (DB credentials, a strong `JWT_SECRET`, etc).
4. Seed at least one row in `admins` with a bcrypt-hashed password for the
   two administrators.
5. `npm start`.
6. Connect the frontend to this API instead of localStorage (replace the
   `store.get/set` calls in `index.html` with `fetch()` calls to `/api/...`,
   and swap the simulated pairing timer for real Socket.IO events from
   `bot:status`).

## Why the WhatsApp pairing isn't "live" here

Baileys needs a real, persistent Node.js process and an actual WhatsApp number
to pair against — that only works on a real server with internet access and
your own WhatsApp number, which this sandboxed environment doesn't have. The
`services/whatsappService.js` file is a working *shape* for that integration
(session storage, pairing-code request, auto-reconnect, status events over
Socket.IO), but you'll want to test it against the live `@whiskeysockets/baileys`
docs since its API changes between versions.

## What's stubbed vs. complete

| Area | Status |
|---|---|
| Dashboard UI/UX, animations, theme | Complete |
| Products / Orders / Customers CRUD (frontend) | Complete (mock data) |
| Owner slots (7 per bot) | Complete (frontend) |
| Pairing flow UI | Complete (simulated) |
| Express routes for auth/products/pairing | Scaffolded, needs a live DB |
| Orders/customers/owners/settings routes | Not yet written — follow the
  `productController.js` pattern to add them |
| Baileys WhatsApp connection | Skeleton only — needs a live server + real number |
| Real JWT auth wired to frontend | Not wired — frontend login is currently simulated |
