# RITVYA — Report. Track. Illuminate.

Smart civic tech platform for reporting, tracking, assigning, and resolving faulty streetlights.

## Stack

- Frontend: React + Vite + Tailwind CSS + React Router + Axios + Leaflet/OpenStreetMap
- Backend: Node + Express + Prisma + PostgreSQL, Argon2id passwords, cookie sessions + CSRF, Zod validation, rate limiting, Helmet
- Photos: Cloudinary authenticated assets in production; local disk only for development

## Production architecture

- Frontend: Vercel, root directory `client`
- Backend: Render, root directory `server`
- Database: managed PostgreSQL
- `client/vercel.json` adds SPA rewrites so direct navigation/refresh of dashboard URLs works
- Vite dev proxy is preserved for local development (`/api` and `/uploads` to `http://localhost:4000`)

## Local development

1. PostgreSQL database available locally.
2. Backend:
   - `cd server`
   - `npm install`
   - copy `.env.example` to `.env` and fill local values
   - `npx prisma migrate dev && npx prisma generate`
   - `npm run seed:admin` (does not overwrite an existing admin password)
   - `npm run dev` (http://localhost:4000)
3. Frontend:
   - `cd client`
   - `npm install`
   - `npm run dev` (http://localhost:5173)

## Roles

- Public registration creates `CITIZEN` accounts only.
- Admin creates `WORKER` accounts from the admin dashboard.
- Admin seed account: set `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `server/.env` before `npm run seed:admin`.

## Tests and checks

- `cd client && npm run build` — production frontend build
- `cd server && npm run test:upload` — image signature and signed-delivery self-check; no DB or network calls
- `cd server && npm audit` — dependency audit
- `cd client && npm audit` — dependency audit
- `cd server && npx prisma validate` — schema validation
- `cd server && npx prisma generate` — Prisma Client generation
- `cd server && npm run test:smoke` — integration smoke test; **only against an isolated staging database**, because it creates real records

Never run the smoke test against production.

## Vercel setup

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables:
  - `VITE_API_URL=https://YOUR-BACKEND.onrender.com` — no trailing slash; do **not** use localhost in production
  - `VITE_TURNSTILE_SITE_KEY=YOUR_TURNSTILE_SITE_KEY` — public site key, required only when Turnstile is enabled

Only public `VITE_*` variables are exposed to the browser. Never put database URLs, API secrets, admin passwords, or email credentials in Vercel frontend env vars.

## Render setup

- Root directory: `server`
- Build command: `npm install && npx prisma generate`
- Start command: `npm start`
- Health check path: `/api/health`
- Environment variables:

| Variable | Description |
|---|---|
| `PORT` | Provided by Render; the server binds to `0.0.0.0` |
| `NODE_ENV` | `production` |
| `CLIENT_ORIGIN` | Exact Vercel frontend origin, e.g. `https://YOUR-FRONTEND.vercel.app`; comma-separated for multiple trusted origins |
| `DATABASE_URL` | Managed PostgreSQL connection string |
| `SESSION_TTL_DAYS` | 1–30, default 7 |
| `COOKIE_SAME_SITE` | `none` for Vercel → Render cross-site requests; `lax` only for same-site domains |
| `COOKIE_DOMAIN` | Optional shared parent domain, e.g. `.example.com`; leave unset for different registrable domains |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `EMAIL_API_URL` | Resend-compatible email API endpoint, e.g. `https://api.resend.com/emails` |
| `EMAIL_API_KEY` | Email provider API key |
| `EMAIL_FROM` | Verified sender address |
| `REQUIRE_EMAIL_VERIFICATION` | `true`; new accounts must verify email |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret key |
| `ADMIN_NAME` | Admin display name used only when creating the first admin |
| `ADMIN_EMAIL` | Admin email; also receives contact-form notifications |
| `ADMIN_PASSWORD` | Strong admin password used only when creating the first admin |

Production fails fast if required values are missing. The server does not silently fall back to local image storage in production.

## Database migrations

Production uses non-destructive deploy migrations only:

```bash
cd server
npx prisma migrate deploy
```

Do not run `prisma migrate reset`, `prisma db push`, or any destructive command against production. The `20261216090000_contact_message_read` migration adds a nullable/defaulted `isRead` column to `ContactMessage`; existing rows are preserved and default to unread. Prisma Client generation is required after deploy.

## Image storage

- Production uploads go to Cloudinary as authenticated assets.
- The database stores a reference like `/uploads/cloud/<public_id>` in `photoUrl` / `resolutionPhotoUrl`; no schema change was needed.
- The server proxies those assets through `/uploads/cloud/:id` after checking the viewer is the owning citizen, an assigned worker, or an admin.
- Direct Cloudinary URLs are never returned to clients and assets require a signed URL.
- File type, size, and byte signature validation is preserved.

## Email, verification, CAPTCHA

- Email delivery is via `EMAIL_API_URL` + `EMAIL_API_KEY` + `EMAIL_FROM` (Resend-compatible payload).
- Verification and reset tokens are random, hashed in PostgreSQL, expiring, and single-use.
- `REQUIRE_EMAIL_VERIFICATION=true` prevents new accounts from being marked verified without completing email verification. Existing verified accounts are untouched.
- Cloudflare Turnstile is verified server-side for registration and contact messages when `TURNSTILE_SECRET_KEY` is set. The frontend needs the public site key.

## Contact inbox

- Public messages are validated, rate-limited, optionally Turnstile-protected, and stored in PostgreSQL.
- Admins can list messages and toggle read/unread at `/admin/messages`; the endpoints are behind `requireAuth` + `requireRole("ADMIN")`.
- If email is configured, a best-effort notification is sent to `ADMIN_EMAIL`. Message storage succeeds even if email delivery fails.

## Security notes

- Session cookies are `HttpOnly`; CSRF cookie is readable by JS for double-submit header.
- Production cookies are `Secure`; `COOKIE_SAME_SITE=none` is the default for cross-site Vercel/Render.
- CORS allows only `CLIENT_ORIGIN` with credentials.
- The health endpoint reports API/database status and environment only — no credentials or stack traces.
- Graceful shutdown disconnects Prisma on `SIGTERM`/`SIGINT`.

## Deliberate simplifications (ceiling + upgrade path)

- `shortcut: email uses a single Resend-compatible HTTP API, not an SMTP library; upgrade if you need attachments, templates, or multiple providers.`
- `shortcut: photos are proxied through the Node server so authorization stays in one place; move to signed short-lived Cloudinary delivery URLs in the client if image traffic becomes heavy.`
- `shortcut: contact inbox is a simple admin-only list with read/unread toggle; add assignment/reply workflow only if operators need it.`
- `shortcut: the admin seed script never overwrites an existing password; use the admin UI or a deliberate password-reset flow for changes.`
