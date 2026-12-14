# RITVYA — Report. Track. Illuminate.

Smart civic tech platform for reporting, tracking, assigning, and resolving faulty streetlights.

## Stack
- Frontend: React + Vite + Tailwind CSS + React Router + Axios + Leaflet/OpenStreetMap
- Backend: Node + Express + Prisma + PostgreSQL, Argon2id passwords, cookie sessions + CSRF, Zod validation, rate limiting, Helmet
- Photos: local disk storage by default; Cloudinary env hooks included for upgrade

## Setup
1. PostgreSQL database available locally (or use a managed URL).
2. Backend:
   - `cd server`
   - `npm install`
   - copy `.env.example` to `.env` and set `DATABASE_URL`, `CLIENT_ORIGIN`, `ADMIN_*`
   - `npx prisma migrate dev && npx prisma generate`
   - `npm run seed:admin`
   - `npm run dev` (http://localhost:4000)
3. Frontend:
   - `cd client`
   - `npm install`
   - `npm run dev` (http://localhost:5173)

## Roles
- Public registration creates CITIZEN only.
- Admin creates WORKER accounts from the admin dashboard.
- Admin seed account: set ADMIN_EMAIL / ADMIN_PASSWORD in server/.env before `npm run seed:admin`.

## Tests
With the API running against a migrated database and the seed admin configured:
`cd server && npm run test:smoke`
The smoke test covers registration, duplicate email, session restore, admin/worker creation, complaint reporting, ownership checks, RBAC, valid status transitions, uploads, resolution verification, and logout. It creates its own accounts and one complaint.

## Operational note
RITVYA does not automatically notify a government department and does not guarantee repairs. Actual response depends on the organization operating the platform. Public tracking shows only status data recorded on this platform.

## Deployment
- Frontend: Vercel (static build from `client/`).
- Backend: Render (Node service from `server/`), with managed PostgreSQL.
- Set `CLIENT_ORIGIN`, `DATABASE_URL`, and admin secrets as environment variables on the host; never commit `.env`.

## Deliberate simplifications (ceiling + upgrade)
- `shortcut: local disk photo storage, adequate for single-instance dev/small deployments; upgrade to Cloudinary/multi-instance object storage before horizontal scaling.`
- `shortcut: password reset tokens are stored but not delivered; no token is logged or returned. Wire an email provider before enabling password reset in production.`
- `shortcut: smoke test uses fetch against a running API instead of a dedicated test database; use an isolated database because it creates real records.`
