# Store Ratings — Backend (Express + MySQL)

Friendly, minimal API that matches the spec. Uses JWT auth and roles.

## Quick start
1) Make sure you have Docker installed (for MySQL). Or point `.env` to an existing MySQL.
2) `cp .env.example .env` and tweak if needed.
3) `docker compose up -d` (starts MySQL on 3306 with db `store_ratings`/root `example`)
4) `npm install`
5) `npm run seed` (creates an admin + owner and a couple of stores)
6) `npm start` → API at `http://localhost:4000`

### Handy test users
- Admin: `admin@example.com` / `Admin#1234`
- Store Owner: `owner@example.com` / `Owner#1234`

Normal users can self-signup via `POST /auth/signup`.
