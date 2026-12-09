# Authentication setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `BETTER_AUTH_URL`,
   and a unique `BETTER_AUTH_SECRET` with at least 32 characters.
2. Set `RESEND_API_KEY` and `AUTH_EMAIL_FROM` to a verified Resend sender to
   enable password-reset email delivery. Set `PAYSTACK_SECRET_KEY` to a Paystack
   test key during development and a live key for production payments.
3. Apply the checked-in database migrations and generate the Prisma client:

   ```sh
   npm run db:migrate:deploy
   npm run db:generate
   ```

4. Start the app with `npm run dev`. Customers can register and sign in at
   `/register` and `/login`; `/account` shows the active subscription and next
   delivery, while profile details and delivery addresses are managed at
   `/account/profile`. Plan checkout requires a saved delivery address.
5. Configure the Paystack webhook URL as
   `https://<your-domain>/api/paystack/webhook`. Keep the secret key server-side;
   payment activation is performed only after transaction verification.
6. To grant staff or administrator access, first create the account through
   registration, then change its `role` in the database. For example:

   ```sql
   UPDATE "User" SET "role" = 'admin' WHERE "email" = 'admin@example.com';
   UPDATE "User" SET "role" = 'staff' WHERE "email" = 'staff@example.com';
   ```

   The role is server-owned and cannot be changed through the customer forms.
