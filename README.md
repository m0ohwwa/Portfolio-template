# Sovannita Touch Portfolio & Private Admin CMS

A production-quality personal developer portfolio and private Admin CMS built with **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL, Auth, Storage, RLS)**, **Zod**, and **React Hook Form**.

## Features

- **Public Portfolio** (`/`): Recreated from `design-reference/WEB.pdf` with seven sections — Home, About, Education & Certificates, Projects, Experience, Skills, and Contact.
- **Private Admin CMS** (`/admin`): Protected by Next.js middleware, server-side Supabase Auth session verification (`getUser()`), and `admin_users` authorization checks.
  - Manage Profile (including Avatar & Resume PDF uploads), Contact Information, Education, Certificates, Projects (with image uploads), Experiences, Skills, Languages, Social Links, and Contact Messages Inbox.
  - Supports Draft/Published visibility and Zod server-side validation.

## Source Code Organization

This project uses Next.js as a full-stack application; it does not use Express or run a separate backend service. Next.js API route handlers stay in `frontend/src/app/api`, while server-only database, authorization, validation, and business logic live in the root `backend/src` workspace and are imported by the Next.js app.

- `frontend/src/app`: Next.js pages, layouts, and API route entry points; URLs remain defined here.
- `backend/src`: Supabase clients, admin authorization and CRUD helpers, validation schemas, and server-side services.
- `frontend/src/features`: Feature-specific UI, hooks, settings, fallback data, and shared domain types.
- `frontend/src/shared`: Reusable UI and browser-safe utilities.
- `frontend/supabase`: Database migrations and seed data.

Keep route definitions in `frontend/src/app/api`; route handlers delegate server work to `backend/src`. The root npm workspaces keep shared dependencies available to both folders.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example`:
   ```bash
   cp frontend/.env.example frontend/.env.local
   ```
   Fill in your Supabase project values:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - Either `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `ADMIN_EMAIL`

3. Apply Supabase SQL migrations from `frontend/supabase` using the Supabase SQL Editor (in order):
   1. `frontend/supabase/migrations/001_initial_schema.sql`
   2. `frontend/supabase/migrations/002_rls_policies.sql`
   3. `frontend/supabase/seed.sql`
   4. `frontend/supabase/migrations/003_contact_social_links.sql`
   5. `frontend/supabase/migrations/004_social_platforms.sql`

   For an existing project, run `003_contact_social_links.sql` after the earlier
   schema and seed scripts to add the Contact social links and update legacy defaults.
   Then run `004_social_platforms.sql` to enable the additional platform types.

   To enable editable browser tab titles and favicons, apply
   `frontend/supabase/migrations/018_site_identity.sql` after the existing migrations.

4. Create your single authorized Admin user in Supabase:
   - In **Authentication → Providers → Email**, disable public sign-ups (**Allow new users to sign up** = OFF).
   - In **Authentication → Users**, create your admin user and copy its `User UID`.
   - Run in SQL Editor:
     ```sql
     INSERT INTO public.admin_users (user_id, email)
     VALUES ('YOUR_USER_UID', 'your-admin-email@example.com');
     ```

5. Run locally:
   ```bash
   npm run dev
   ```

## Verification Scripts

```bash
npx tsc --noEmit -p frontend/tsconfig.json
npm run lint
npm run build
npm run test:db
npm run test:auth
npm run test:crud
```

## Deploying to Vercel

1. Push the repository to GitHub (`.gitignore` excludes `.env.local` and `node_modules`).
2. Import the repository in **Vercel** and set **Root Directory** to `frontend`.
3. Add Environment Variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - Either `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `ADMIN_EMAIL`
4. Deploy.
