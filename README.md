# Golden Charm by Shaham
1. Create a Supabase project. Run `supabase/schema.sql` in its SQL editor.
2. Copy `.env.example` to `.env.local` and add the project URL and anon key.
3. `npm install && npm run dev`, then open http://localhost:3000
4. Add your Cloudinary cloud name, API key and secret to `.env.local`.
5. In Supabase Auth URL settings, set the site URL and allow `/account` as a redirect. Keep email sign-ups and confirmation on.
6. Sign up at /login, then make yourself owner in the SQL editor:
   `update profiles set role='admin' where email='you@example.com';`
   Admin console: /admin (sign in there)

Run schema.sql on an empty database (reset the old one if you ran the earlier version).
Content keys used by the homepage: `headline`, `announcement`.

Then run `supabase/002_content.sql` once.

Then run `supabase/003_social.sql`.

## Google and Facebook sign-in
In each provider's console, set the callback URL to `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`,
then paste the credentials into Supabase > Authentication > Providers and enable it.
- Google: Google Cloud Console, create an OAuth client ID (Web application). Copy client ID and secret.
- Facebook: Meta for Developers, create an app with Facebook Login, allow the email permission,
  add a privacy policy URL and switch the app to Live. Copy app ID and secret.

In Supabase URL configuration, allow `http://localhost:3000/account` and your live `/account` URL.

## Email
1. Run `supabase/004_email.sql`.
2. Create a Resend account, verify your domain and add an API key.
3. Fill `SUPABASE_SERVICE_ROLE_KEY` (server only, never share it), `RESEND_API_KEY`, `EMAIL_FROM` and `SITE_URL`.
4. Sign-up and password emails come from Supabase: set Resend as its custom SMTP provider.

A launch email goes out once, when a new product is first saved as published.

## Customer gallery
Run `supabase/005_gallery.sql`, then add photos under Admin > gallery.

## Custom orders, transfers and favourites
Run `supabase/006_requests.sql`, then fill the account fields under Admin > settings.

## Extras
Run `supabase/007_extras.sql`. Set cod_limit, advance_percent and gift_wrap_fee in settings, and add bouquet parts in admin.

Run `supabase/008_bouquet_images.sql`. Upload bouquet images as transparent PNG or WebP.

Run `supabase/009_indexes.sql` to speed up common lookups.

Run `supabase/010_brand.sql` last.

## Not built yet
Online payment gateways, WhatsApp notifications,
multiple images per product, rate limiting and Cloudflare deployment.
