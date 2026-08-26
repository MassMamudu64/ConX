# S-Connect MVP

A minimal student connection app built with Next.js and Supabase.

## Local setup

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the project's SQL editor.
3. Create `.env.local` in the project root using the public project URL and anon key from the Supabase project dashboard:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. Restart the development server after changing environment variables:

   ```powershell
   npm run dev
   ```

Open <http://localhost:3000/login>.

Supabase Storage is intentionally unused because this MVP has no uploads.
