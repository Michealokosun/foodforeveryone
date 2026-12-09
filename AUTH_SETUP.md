# Authentication setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `BETTER_AUTH_URL`,
   and a unique `BETTER_AUTH_SECRET` with at least 32 characters.
2. Set `RESEND_API_KEY` and `AUTH_EMAIL_FROM` to a verified Resend sender to
   enable password-reset email delivery.
3. Apply the database schema and generate the Prisma client:

   ```sh
   npm run db:migrate:dev -- --name auth_and_customer_profiles
   npm run db:generate
   ```

4. Start the app with `npm run dev`. Customers can register and sign in at
   `/register` and `/login`; their profile and delivery addresses are managed
   at `/account`.
5. To grant staff or administrator access, first create the account through
   registration, then change its `role` in the database. For example:

   ```sql
   UPDATE "User" SET "role" = 'admin' WHERE "email" = 'admin@example.com';
   UPDATE "User" SET "role" = 'staff' WHERE "email" = 'staff@example.com';
   ```

   The role is server-owned and cannot be changed through the customer forms.
6. In production, apply checked-in migrations with `npm run db:migrate:deploy`.
