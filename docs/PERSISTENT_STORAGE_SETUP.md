# Persistent storage setup

The site supports two storage modes.

## Mode 1: local

Default mode:
- `SITE_STORAGE_MODE=local`
- data is read from local JSON files in `data/`
- good for local testing
- not reliable for production persistence on Vercel

## Mode 2: supabase

Production-ready mode:
- `SITE_STORAGE_MODE=supabase`
- `SUPABASE_URL=...`
- `SUPABASE_SERVICE_ROLE_KEY=...`
- optional: `SITE_DOCUMENTS_TABLE=site_documents`

In this mode the app stores key documents in one table through Supabase REST.

## Required files

Use these files in order:
- `docs/supabase-site-documents.sql`
- `docs/supabase-seed-site-documents.sql`
- `docs/vercel-env-template.txt`

## Required table

Run:
- `docs/supabase-site-documents.sql`

It creates:
- `key text primary key`
- `payload jsonb not null`
- `updated_at timestamptz`

## Exact seed

Then run:
- `docs/supabase-seed-site-documents.sql`

This will insert or update the current live documents:
- `users`
- `auth-config`
- `catalog`

## Vercel env

Copy values from:
- `docs/vercel-env-template.txt`

You must set:
- `AUTH_SECRET`
- `SITE_STORAGE_MODE=supabase`
- `SITE_DOCUMENTS_TABLE=site_documents`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

## Recommended production order

1. Create the Supabase project.
2. Run `docs/supabase-site-documents.sql`.
3. Run `docs/supabase-seed-site-documents.sql`.
4. Add env vars in Vercel using `docs/vercel-env-template.txt`.
5. Redeploy the site.
6. Open `/admin` and verify that storage mode is no longer local.
7. Change default user passwords immediately.

## Important note

If `SITE_STORAGE_MODE=local`, the admin panel still works, but file writes may be temporary on Vercel.
Only `supabase` mode should be treated as persistent production storage.