# AIIR Admin

The operator panel for the AIIR marketplace. Next.js 16 (App Router), React 19, Tailwind 4 and TanStack Query. It talks to `jim-aiir-backend` over `/api/v1/admin/*` and uses the same cookie session as the storefront.

## Run it

You need the backend running first (`jim-aiir-backend`, port 4000).

```bash
cp .env.example .env.local   # then adjust if your ports differ
npm install
npm run dev                  # http://localhost:3001
```

Sign in with an admin account. The seed creates `admin@aiir.test` / `Password123!`. Change that password before any shared deployment. Accounts without the `admin` role can sign in, but they see a "no access" screen.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend base URL including `/api/v1`. |
| `NEXT_PUBLIC_STOREFRONT_URL` | Storefront origin. Seeded product images (`/images/...`) are served from there, and "View on store" links point there. Uploaded images (`/uploads/...`) come from the API host. |

Auth uses the backend's httpOnly cookies (`aiir_access`, `aiir_refresh`). The browser only sends them when the admin and the API are same-site, for example both on `localhost`, or `admin.example.com` and `api.example.com`. The backend's `CORS_ORIGINS` must list the admin origin.

Scripts: `npm run typecheck`, `npm run lint`, `npm run build`, `npm start`.

## What is in it

| Area | Screens |
|---|---|
| Today | KPI tiles with 7/30/90-day trends; the daybook, a dated ledger of new orders, store and product applications, reviews, comments, questions and messages, with approve/reject/publish/answer inline; breakdowns by order and product status. |
| Sales | Orders (status tabs, store filter, search; detail with per-store status, payment, history, addresses) and coupons. |
| Catalogue | Products (approval queue, full editor with gallery upload) and the category tree. |
| Marketplace | Stores (applications, approve/reject/suspend, full store editor) and customers & accounts (roles, suspend). |
| Community | Reviews and blog comments (moderation), product questions (answer, publish, close) and contact messages. |
| Content | Blog posts (editor with cover image) and newsletter subscribers (CSV export). |
| Settings | Approval and moderation switches, currency, shipping and payment methods. Account: profile and password. |

The sidebar badges and the "Waiting on you" tile come from `GET /admin/stats` and refresh every minute.

## Code map

```
src/app/login/            sign-in screen
src/app/(admin)/          every signed-in screen; layout.tsx mounts the shell and auth gate
src/components/shell/     sidebar, top bar (quick search, theme, account), AuthGate
src/components/ui/        buttons, fields, badges, dialogs, tables, page furniture, image upload
src/components/dashboard/ daybook and trend columns
src/lib/api.ts            fetch wrapper: cookies, one shared refresh on 401, ApiError with field errors
src/lib/query.ts          useApi / useAction (invalidate + toast) / useUrlState (filters in the URL)
src/lib/decisions.ts      shared approve/reject/publish/moderate actions with reason dialogs
src/lib/types.ts          response types matching the backend's DTOs
```

List filters and pages live in the URL, so every filtered view can be linked and survives a reload. Mutations invalidate the list they touched plus `/admin/stats`, so badges stay in step.
