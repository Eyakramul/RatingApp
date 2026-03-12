# Store Ratings (Express + React + MySQL)

This is a friendly, minimal implementation "Rating application". 

## Run everything
1) Backend
   - `cd backend`
   - `cp .env.example .env`
   - `docker compose up -d`   # brings up MySQL with sample creds
   - `npm install`
   - `npm run seed`           # creates admin/owner + sample stores
   - `npm start`              # API on http://localhost:4000

2) Frontend
   - `cd ../frontend`
   - `npm install`
   - `echo VITE_API_URL=http://localhost:4000 > .env`
   - `npm run dev`            # visit the URL it prints

## Test logins
- Admin: admin@example.com / Admin#1234
- Owner: owner@example.com / Owner#1234

Normal users self‑register from the UI.
