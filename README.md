# ProjectFlow Dashboard

This app is now wired to Supabase for:

- Email/password authentication
- Profiles, departments, projects, tasks, comments, notifications, and activity
- File uploads through Supabase Storage
- Workspace settings persisted in the database

## Local setup

1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env` and set:
   `NEXT_PUBLIC_SUPABASE_URL`
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. In the Supabase SQL editor, run:
   `supabase/schema.sql`
4. Start the app:
   `npm run dev`

## Production build

Run:

`npm run build`

The app outputs a static Vite bundle in `dist/`.

## Deployment

This frontend can be deployed to any static host that supports environment variables, including Vercel, Netlify, Cloudflare Pages, or Supabase Hosting.

Required runtime variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Do not expose `SUPABASE_SERVICE_ROLE_KEY` or any other secret key in the frontend.

## Notes

- The schema enables authenticated CRUD across the workspace tables.
- The `documents` storage bucket is created by the SQL script.
- If email confirmation is enabled in Supabase Auth, new users must confirm their email before signing in.
