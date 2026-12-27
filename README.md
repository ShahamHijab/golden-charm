# Golden Charm by Shaham
1. Create a Supabase project. Run `supabase/schema.sql` in its SQL editor.
2. Copy `.env.example` to `.env.local` and add the project URL and anon key.
3. `npm install && npm run dev`, then open http://localhost:3000
4. Add your Cloudinary cloud name, API key and secret to `.env.local`.
5. In Supabase Auth URL settings, set the site URL and allow `/account` as a redirect. Keep email sign-ups and confirmation on.
6. Sign up at /login, then make yourself owner in the SQL editor:
   `update profiles set role='admin' where email='you@example.com';`
   Sign in at /login and the owner account opens the admin console.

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
2. Turn on 2-Step Verification for the Gmail account, then create an App Password.
3. Fill `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `SUPABASE_SERVICE_ROLE_KEY` (server only) and `SITE_URL`.
4. For sign-up and password emails, set Supabase custom SMTP: smtp.gmail.com, port 465, same user and App Password.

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

## Inventory
Run `supabase/011_inventory.sql`, then open Admin > Inventory.

## Not built yet
Online payment gateways, WhatsApp notifications,
multiple images per product, rate limiting and Cloudflare deployment.

Run `supabase/012_product_images.sql` to allow several photos per product.
Run `supabase/013_bouquets.sql` for the new bouquet builder.
Then run `supabase/014_bouquet_extras.sql` for bouquet sizes and extras.
Then run `supabase/015_flower_size.sql` for big and small flowers.
