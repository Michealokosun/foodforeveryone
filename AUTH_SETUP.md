# Authentication setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `BETTER_AUTH_URL`,
   and a unique `BETTER_AUTH_SECRET` with at least 32 characters.
   The deployed app reads `DATABASE_URL`; in Vercel, set it to the database
   connection string even if your provider also supplies `PRISMA_DATABASE_URL`.
2. Set `RESEND_API_KEY` and `AUTH_EMAIL_FROM` to a verified Resend sender to
   enable password-reset and subscription-activation emails. Configure
   `MANUAL_PAYMENT_BANK_NAME`, `MANUAL_PAYMENT_ACCOUNT_NAME`,
   `MANUAL_PAYMENT_ACCOUNT_NUMBER`, and `MANUAL_PAYMENT_WHATSAPP_NUMBER` for
   manual bank transfers. Keep these environment variables in Vercel/local
   environment configuration, not in source control.
3. Apply the checked-in database migrations to the database in `DATABASE_URL`
   and generate the Prisma client. For Vercel, apply migrations to the
   Production database before deploying schema-dependent changes:

   ```sh
   npm run db:migrate:deploy
   npm run db:generate
   ```

4. Start the app with `npm run dev`. Customers can register and sign in at
   `/register` and `/login`; `/account` shows the active subscription and next
   delivery, while profile details and delivery addresses are managed at
   `/account/profile`. Plan checkout requires a saved delivery address. After
   the customer submits a transfer, review its receipt in WhatsApp and activate
   the pending subscription from `/admin`. The customer receives an email when
   the subscription is activated. Use the international format (including
   country code) for `MANUAL_PAYMENT_WHATSAPP_NUMBER`. Paystack checkout and
   webhooks are paused. Apply the new `PENDING_REVIEW` migration to production
   before deploying this manual-payment flow.
5. To grant staff or administrator access, first create the account through
   registration, then change its `role` in the database. For example:

   ```sql
   UPDATE "User" SET "role" = 'admin' WHERE "email" = 'admin@example.com';
   UPDATE "User" SET "role" = 'staff' WHERE "email" = 'staff@example.com';
   ```

   The role is server-owned and cannot be changed through the customer forms.


   'gfb&m^4Kyz42c$

   handle rejection and scheduling
