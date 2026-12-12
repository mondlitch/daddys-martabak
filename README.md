# Daddy's Martabak website

Storefront (plain HTML/CSS/JS) + a simple **admin portal** so the family can add items, change prices, upload photos and mark things **Available / Sold Out** from a phone.

- **Static preview (GitHub Pages):** works on its own using `menu-data.js`.
- **Live shop (Render + Supabase):** `server.js` serves the same site plus `/admin`; the storefront automatically uses the database menu when `/api/menu` is available, and falls back to `menu-data.js` when it isn't.

## Files
| File | What it does |
|---|---|
| `index.html`, `styles.css`, `app.js` | Storefront |
| `menu-data.js` | Shop details, categories, starter menu (also used to seed the database), FAQ |
| `admin.html`, `admin.css`, `admin.js` | Parent-friendly admin portal (English / Bahasa Indonesia) |
| `server.js` | Express server + API |
| `db.js` | Storage: Supabase when configured, otherwise `data/store.json` + `uploads/` |
| `supabase/schema.sql` | Tables, starter data and photo bucket |
| `render.yaml` | Render deploy settings |

## Go live: Supabase + Render (free tiers)

### 1. Supabase (database + photos)
1. Sign up at https://supabase.com → **New project** (any name, pick a region close to NZ e.g. Sydney, save the database password somewhere safe).
2. Open **SQL Editor → New query**, paste the whole of `supabase/schema.sql`, press **Run**. This creates the tables, the starter menu and the public `item-photos` bucket.
   (If the bucket line errors, create it by hand: **Storage → New bucket → name `item-photos` → tick Public**.)
3. Go to **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role** secret key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret, never put it in the website code).

### 2. Render (the server)
1. Sign up at https://render.com with GitHub → **New → Blueprint** → choose `mondlitch/daddys-martabak`. Render reads `render.yaml`.
2. When asked, fill in:
   - `ADMIN_PASSWORD`: the password your parents will type (make it long but memorable).
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from step 1.
   - `SESSION_SECRET` is generated automatically.
3. Click **Apply**. When it's live, open `https://<your-app>.onrender.com/api/health`. It should say `"storage":"supabase"`.

### 3. Set up your parents' phones
1. Open `https://<your-app>.onrender.com/admin` on their phone, sign in once (it stays signed in for 30 days).
2. Add it to the home screen: Chrome menu ⋮ → **Add to Home screen** (iPhone Safari: Share → **Add to Home Screen**).
3. Show them: **EN | ID** button for language, the big green/grey switch for **Available / Sold Out** (saves instantly), **+ Add New Item**, **Edit**, **Delete**, and **Shop Info** for the top banner, order-ahead days, pickup note, hours and WhatsApp.

Note: Render's free plan sleeps after ~15 minutes without visitors, so the first visit can take up to a minute to wake up.

## Run locally
```
npm install
cp .env.example .env     # optional; without Supabase vars it uses data/store.json
npm start                # http://localhost:3000  and  http://localhost:3000/admin
```
Without `ADMIN_PASSWORD`, local development uses the password `martabak123` (production refuses to start without one).
Static-only preview: `python3 -m http.server 8000`.

## API (for reference)
Public: `GET /api/health`, `GET /api/menu`.
Admin (signed-in cookie): `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session`, `GET|POST /api/admin/items`, `PUT|DELETE /api/admin/items/:id`, `PATCH /api/admin/items/:id/toggle`, `POST /api/admin/upload` (field `photo`, image, max 5 MB), `PUT /api/admin/settings`.

## Editing the static fallback
`menu-data.js` holds the shop details, categories, starter items (prices are examples), How to Order and FAQ. Once the database is live, menu items and the banner are managed in `/admin` instead.
