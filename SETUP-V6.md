# Medwin Montage — v6 setup (Google sign-in · Selected Work videos · SEO · management connection)

Do these in order. Nothing here deletes or rewrites existing data.

## 0. Back up first
- **Management site:** `supabase db dump -f backup-before-v6.sql` (from the management project folder, after `supabase link`).
- **Website database:** Supabase (website project) → Database → Backups, or `pg_dump`.

## 0b. Your live site is several versions behind
GitHub (and so Vercel) still had the **v2 "upgrade"** code. This update also brings everything from v3–v5
(crew accounts, real-time notifications, video uploads, forgot-password, crew roles, push notifications, speed work).
Make sure these Vercel environment variables exist, in addition to the ones below:
- `CREW_JWT_SECRET` — any 32+ random characters (without it crew registration fails)
- `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` — run `npx web-push generate-vapid-keys`; subject `mailto:medwinmontage@gmail.com`
- Email for password-reset codes: either `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` (Gmail app password works)
  or `RESEND_API_KEY` + `MAIL_FROM`
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — for uploads (videos, images, resumes)

**Order matters:** run step 1 (`npx prisma db push`) against the production database **before** merging the GitHub
pull request. The old site keeps working with the new tables in place; the new site needs them.

## 1. Website database — new tables and columns
From your computer, in this project folder:
```bash
npm install
npx prisma db push
```
This adds the tables and columns from v3–v6 (crew accounts, notifications, password resets, crew roles, push subscriptions,
`googleId`, `BridgeEvent` …). It only adds — existing rows are untouched. Use the production `DATABASE_URL` in a local `.env`.

## 2. Google sign-in on the website
1. Open https://console.cloud.google.com → create (or pick) a project.
2. **APIs & Services → OAuth consent screen:** choose *External*, app name "Medwin Montage", support email
   medwinmontage@gmail.com, logo, then add the domain `medwinmontage.com`. Publish the app ("In production").
3. **APIs & Services → Credentials → Create credentials → OAuth client ID → Web application.**
   - Authorised JavaScript origin: `https://medwinmontage.com`
   - Authorised redirect URI: `https://medwinmontage.com/api/auth/google/callback`
4. Copy the **Client ID** and **Client secret** into Vercel → Settings → Environment Variables as
   `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then redeploy.
5. The "Continue with Google" button appears on My Account and Join as Crew. New Google users are asked once for
   their WhatsApp number. Someone who already registered with the same Gmail is linked to their existing account.

## 3. Google sign-in on the management site (existing accounts only)
1. In the **same** Google OAuth client, add another redirect URI:
   `https://<management-project-ref>.supabase.co/auth/v1/callback`
2. Management Supabase → **Authentication → Sign In / Providers → Google**: switch on, paste the Client ID and secret.
3. Same page: **turn OFF "Allow new users to sign up"** (accounts are still created by an admin in the app).
4. Authentication → URL Configuration: add your management site address (e.g. `https://manage.medwinmontage.com/**`)
   to Redirect URLs.
5. SQL Editor → run `supabase/migrations/0017_google_sign_in.sql` (management branch `rebrand-remove-mflow`; run 0016 first) (blocks Google self sign-up in the database too).
6. Vercel/Netlify (management site) → env var `VITE_GOOGLE_SIGNIN=true`, redeploy.
A person signs in with Google using the **same email** the admin gave their account.

## 4. Connect the website and the management site
1. Make one secret: `openssl rand -hex 32` (or any 64 random letters/numbers). Keep it private.
2. Management Supabase → Database → Extensions: make sure **pg_net** is on (and **pg_cron** if you want automatic retries).
3. SQL Editor → run `supabase/migrations/0018_website_bridge.sql`, then:
   ```sql
   select public.configure_website_bridge('https://medwinmontage.com', 'PASTE-THE-SECRET-HERE');
   ```
4. Website on Vercel → Environment Variables:
   - `MANAGEMENT_SUPABASE_URL` = management project URL (`https://<ref>.supabase.co`)
   - `MANAGEMENT_SUPABASE_ANON_KEY` = management project **anon/public** key (never the service-role key)
   - `BRIDGE_SECRET` = the same secret
   - `CRON_SECRET` = another random string (lets the daily retry run)
   Redeploy.
5. Check `https://medwinmontage.com/api/health` — there should be no warning about the management site or Google.
6. Make a test booking on the website → it appears in the management site under **Website Inbox** within seconds.
   **Accept — make client** creates the client (and a video request) and the customer sees "Processing" on the website;
   every video status change after that is shown to them. Crew applications have **Hire**; anything can be **Declined**
   (customer is told) or **Archived** (silent).

## 5. SEO
- New page: **/services** — every service with starting prices, Thanjavur, Trichy and Coimbatore sections, and all
  38 Tamil Nadu + 14 Kerala districts. Prices and wording are in `src/lib/seoContent.ts`.
- The home page title/description now target Thanjavur, Trichy and Coimbatore. If you typed your own values in
  Admin → SEO Settings, yours are kept.
- After deploying: Google Search Console → add `https://medwinmontage.com` → submit `https://medwinmontage.com/sitemap.xml`
  → URL Inspection on `/services` → *Request indexing*.
- Keep your Google Business Profile complete (category, service areas Thanjavur/Trichy/Coimbatore, photos, weekly posts)
  and ask happy clients for Google reviews — these matter more for "near me" searches than anything on the page.

## 6. Selected Work videos
Admin → Portfolio → Edit → **Upload from my device**. The video plays by itself (muted, looping) when visitors scroll
to Selected Work and pauses when they scroll away. Export clips at 720p, 10–20 seconds, under 15 MB
(CapCut: Export → 720p, 30 fps, "Recommended") — each visitor downloads the clip, and Supabase's free plan includes
about 5 GB of downloads a month. Projects that still use a YouTube link keep working until you upload a file.
