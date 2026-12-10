# SweatBox backend

## Run locally

1. Copy `.env.example` to `.env` and set `MONGO_URI`, `CLIENT_URL`, `ADMIN_EMAIL`, an `ADMIN_PASSWORD` of at least 16 characters, and `CHAPA_SECRET_KEY` from your Chapa dashboard. Use a test key for development and keep the key server-side.
2. Install dependencies with `npm install`.
3. Start the API with `npm run dev`.

The admin dashboard is available at `/admin`. Member accounts can be created or signed into at `/member`. Membership checkout uses Chapa hosted payments in ETB; registrations are marked paid only after server-side verification. Existing registrations remain unlinked until an admin assigns them to a member account. Email preferences are stored, but email delivery is not integrated. Admin sessions use HTTP-only cookies; member passwords are stored as scrypt hashes.

The admin API protects registration, member, plan, day-pass, schedule, and inquiry management routes. Do not expose `.env` or use the example credentials in production.
