# FUTO Services (Next.js)

One Next.js app that replaces the old static HTML frontend **and** the Express backend.
Same Postgres (Neon) database, same Cloudinary account, same API paths (`/api/...`).

## Run it

```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run dev                    # http://localhost:3000
```

Production check: `npm run build && npm start`.

Your database already has the tables. For a **new** database, run `db/schema.sql` once
(it includes the `profile_views` / `whatsapp_contacts` columns that used to live in `addColumns.js`).

### Environment variables

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Neon connection string. On Vercel use the pooled one (host contains `-pooler`). |
| `JWT_SECRET` | Long random string (`openssl rand -hex 32`). Changing it logs everyone out. |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Image uploads. |

## Deploy (Vercel)

Import the repo, add the five environment variables, deploy. There is no separate backend to host anymore,
so the Render service can be switched off once you've confirmed everything works.

## Where things went

| Old | New |
| --- | --- |
| `index.html` | `app/(home)/` → `/` |
| `search.html` | `app/(search)/search/` → `/search?q=…&cat=…` |
| `auth.html` | `app/(auth)/auth/` → `/auth?mode=register&role=provider` |
| `provider-profile.html?id=5` | `app/(profile)/providers/[id]/` → `/providers/5` |
| `dashboard-client.html` | `app/(dash-client)/dashboard/client/` → `/dashboard/client` |
| `dashboard-provider.html` | `app/(dash-provider)/dashboard/provider/` → `/dashboard/provider` |
| `js/api.js` | `lib/api.ts` (same `Auth`, `Providers`, `Search`, `Services`, `Reviews`, `Gallery`) + `lib/session.ts` |
| `js/main.js` mock data | removed (the pages use the real API) |
| `backend/controllers/*`, `routes/*` | `app/api/**/route.ts` |
| `backend/middleware/auth.js` | `lib/jwt.ts` → `requireAuth()` |
| `backend/middleware/upload.js` | `lib/cloudinary.ts` |
| `backend/config/db.js` | `lib/db.ts` |

### Why the folders in `app/` have brackets like `(home)`

Each of your pages had its own inline `<style>` block, and they overlap (`.navbar`, `.btn-primary`, `.toast`
mean different things on different pages). Rather than rewrite the CSS, every page group is its own *root layout*
(`app/(search)/layout.tsx`, etc.) and imports its own CSS file, copied verbatim from the old HTML.
CSS never leaks between groups. The trade-off: moving between groups (e.g. Search → Auth) is a full page load,
exactly like the old multi-page site. If you later want instant transitions, merge the shared styles
(navbar, buttons, footer) into one `globals.css` and use a single root layout.

## Behaviour changes worth knowing

- Frontend calls `/api/...` on the same origin: no CORS list, no localhost-vs-Render switch.
- React escapes all text, which closes an XSS hole in the old pages (they built HTML with `innerHTML` from database values).
- Register validates provider fields *before* inserting, so a failed signup no longer leaves an orphan user.
- Gallery delete now removes the image from Cloudinary (the old code computed the wrong public ID).
- Uploads are validated (JPG/PNG, max 4 MB — Vercel's request limit is ~4.5 MB) *before* going to Cloudinary.
- Review ratings must be whole numbers 1–5.
- Search is debounced, ignores out-of-order responses, and "Newest" sorting actually works.
- Provider dashboard: profile completeness is calculated; reviews use the real field names (`first_name`, `review_text`);
  service delete works (the old `deleteService` function never existed); saving the profile now sends `email`
  (the old page didn't, so the backend overwrote it with NULL); the avg-rating field is `avg_rating`.
- Client dashboard: the "Searches Made / Contacted / Saved" counters show `0` instead of made-up numbers, and
  settings only update the local copy — there is still no "update user" or "change password" endpoint.

## Not done / next ideas

- Password change, account deletion, saved providers, "my reviews" for clients (no backend endpoints exist yet).
- Tokens still live in `localStorage` like before. Moving to an httpOnly cookie would be safer.
- Provider owner name can't be edited (it lives on the `users` table; no endpoint).
