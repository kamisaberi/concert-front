# Aryotik — Frontend

Bilingual (Persian / English) ticketing marketplace built with **Next.js 16**, React 19, TypeScript, Tailwind CSS 4, TanStack Query, Zustand, and next-intl.

The storefront, customer account, booking/checkout, scanner, and key organizer/admin management views read and write through the **FastAPI backend** in `../back` (base URL `/api/v1`). A few analytics and settings screens still use curated demo data until their remaining routes are wired.

## Requirements

- Node.js 20+
- The backend running at `http://localhost:8000` (see `../back/README.md`)

## Environment

Copy `.env.example` to `.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
API_BASE_URL=http://localhost:8000/api/v1
```

`NEXT_PUBLIC_API_BASE_URL` is used by the browser; `API_BASE_URL` is used by Server Components. Both point at the same API.

## Run

```bash
# terminal 1 — backend
cd ../back
.venv\Scripts\activate        # Windows
uvicorn app.main:app --reload --port 8000

# terminal 2 — frontend
npm install
npm run dev
```

Open http://localhost:3000 — Persian (`fa`, RTL) is the default locale; `/en` is LTR. The theme defaults to light with a dark toggle.

## Demo accounts

Password for all demo users is `1234`. OTP code is always `1234` in development.

| Role | Email |
| --- | --- |
| Customer | `sara.ahmadi@example.com` |
| Organizer (concerts) | `live@aryotik.com` |
| Organizer (cinema) | `cinema@aryotik.com` |
| Organizer (theater) | `theater@aryotik.com` |
| Admin | `admin@aryotik.com` |
| Gate staff | `staff@aryotik.com` |

## How the integration is layered

- `src/lib/api.ts` — typed `fetch` wrapper, bearer-token storage, `authApi`.
- `src/lib/api-adapters.ts` — maps FastAPI payloads to the frontend's existing domain types (`EventItem`, `Venue`, `Artist`, …).
- `src/lib/api-server.ts` — Server Component loaders (`loadHome`, `loadEvents`, `loadEvent`, `loadVenues`, …) with `revalidate` and a graceful fallback to the bundled catalog if the API is unavailable during a build.
- Client flows (auth, booking, checkout, account, scanner, organizer events, admin users/orders/approvals) call the API directly with `apiFetchAuthed`.

The sample data is seeded by the backend (`../back/app/db/seed.py`): 38 events, 14 venues, 17 artists, 20,000+ seats across all three seating modes, paid orders with QR e-tickets, wallets, payouts, and moderation queues.

## Scripts

```bash
npm run dev        # dev server
npm run build      # production build
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
```

> Note: the frontend reads images from its own `public/images` folder. Backend records store the same `/images/...` paths, so no image-domain configuration is required.

## Payments and SMS

Both are mocked for the demo:

- **Shaparak** — checkout redirects to the backend's mock PSP page, which completes or fails the payment and redirects back to `/checkout/result`.
- **SMS / OTP** — no messages are sent; the code is `1234` and is printed in the backend log.
