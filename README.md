# Seetha Jayanthi 2027 — Interactive Festival Greeting Platform

An interactive, bilingual (**English** & **ಕನ್ನಡ / Kannada**) digital celebration platform for **Seetha Jayanthi 2027 (14 May 2027)**. Visitors can create personalised devotional greetings featuring their own photograph, share unique webpage links via WhatsApp or SMS, and pass the blessing forward through a tracked referral chain (`parent_greeting_id`).

---

## Technology Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, Motion for React (`motion/react`), Lucide Icons, custom SVG devotional artwork & CSS ornaments
- **Backend / Edge**: Cloudflare Workers + Hono (`worker/index.ts`, `worker/app.ts`) with dynamic Open Graph metadata injection for `/g/:token`
- **Database & Storage**: Supabase PostgreSQL (with Row Level Security) + Private Supabase Storage bucket (`greeting-photos`)
- **Local Development Mode**: Built-in Hono Node dev server (`server/dev.ts`) with an isolated in-memory store when Supabase credentials are not yet configured
- **Testing**: Vitest + React Testing Library + JSDOM

---

## Project Structure

```text
seetha-jayanthi-2027/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── animations/       # FloatingPetals (respects prefers-reduced-motion + pause toggle)
│   │   ├── decorations/      # DevotionalArtwork, BrassDiya, LotusMotif, FloralMandala
│   │   ├── forms/            # PhotoUploader (upload, camera capture, crop, consents)
│   │   ├── greeting/         # GreetingCardView (shared 3-theme card), SharePanel
│   │   └── navigation/       # Navbar, Footer
│   ├── hooks/                # useLanguage, useMotionPreference
│   ├── pages/                # HomePage, CreateGreetingPage, GreetingPage, AdminPage, NotFoundPage
│   ├── styles/               # index.css (palette, typography, reduced-motion, responsive table)
│   ├── translations/         # en.ts, kn.ts
│   ├── types/                # greeting.ts
│   └── utils/                # themes.ts, share.ts, imageProcessing.ts
├── worker/
│   ├── storage/              # store.ts, supabaseStore.ts, localStore.ts
│   ├── utils/                # security.ts (tokens, validation, HTML/CSV escaping, HMAC auth)
│   ├── app.ts                # Hono API routes, OG injection, SVG OG thumbnail
│   └── index.ts              # Cloudflare Worker entry point
├── server/
│   └── dev.ts                # Local Node dev server for API routes
├── supabase/
│   └── migrations/
│       └── 0001_initial_schema.sql
├── tests/
│   ├── setup.ts
│   ├── api.test.ts
│   └── ui.test.tsx
├── wrangler.jsonc
├── .env.example
└── package.json
```

---

## Installation & Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables** (optional for local dev; required for Supabase production):
   ```bash
   cp .env.example .env
   ```
   When `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are not configured, the local API server automatically runs in **local mode** (in-memory store). Note that local mode data resets when the server restarts.

3. **Start the local development servers** (Vite frontend on `http://localhost:5173` + Hono API on `http://localhost:8787`):
   ```bash
   npm run dev
   ```

4. **Default local Admin Passcode**:
   When `ADMIN_PASSCODE` is not set in your environment, local dev uses `seetha-jayanthi-2027-admin`. Always set a strong `ADMIN_PASSCODE` and `ADMIN_SESSION_SECRET` in production.

---

## Supabase Setup (Production Database & Private Storage)

1. **Create a Supabase project** at [supabase.com](https://supabase.com).
2. **Run the database migration**:
   - Open **SQL Editor** in your Supabase Dashboard.
   - Paste and run the contents of `supabase/migrations/0001_initial_schema.sql`.
   - This creates:
     - `campaigns` (seeded with `Seetha Jayanthi 2027` on `2027-05-14`)
     - `greetings` (with `share_token`, `parent_greeting_id`, `photo_storage_consent`, `future_campaign_consent`)
     - `share_events` (user-initiated share actions only; zero recipient PII)
     - `admin_users`
     - Row Level Security (RLS) policies on all tables
     - Private storage bucket `greeting-photos` (`public: false`, 5 MB limit, JPEG/PNG/WebP only)
3. **Verify Storage Bucket**:
   - In **Storage -> Buckets**, confirm `greeting-photos` exists and **Public bucket** is **OFF**.
   - Photographs are streamed securely through `/api/greetings/:token/photo` by the Worker after validating the share token.

---

## Admin Account Setup

1. Set `ADMIN_PASSCODE` and `ADMIN_SESSION_SECRET` (at least 32 characters each) as Cloudflare Worker secrets.
2. *(Optional Supabase Auth)*: Insert your admin email into `public.admin_users` and add it to `ADMIN_EMAILS`.
3. Visit `/admin` and sign in with your administrator passcode.

---

## Required Environment Variables

| Variable | Where | Description |
| :--- | :--- | :--- |
| `APP_BASE_URL` | `wrangler.jsonc` / `.env` | Public URL used for share links & Open Graph tags (e.g., `https://seethajayanthi.example.com`) |
| `SUPABASE_URL` | Worker Secret / `.env` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Worker Secret / `.env` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Worker Secret / `.env` | Server-side only service role key (never exposed to browser) |
| `SUPABASE_STORAGE_BUCKET` | Worker Var / `.env` | Private bucket name (`greeting-photos`) |
| `ADMIN_PASSCODE` | Worker Secret / `.env` | Administrator sign-in passcode |
| `ADMIN_SESSION_SECRET` | Worker Secret / `.env` | Secret key for signing HMAC-SHA256 admin session cookies |
| `ADMIN_EMAILS` | Worker Var / `.env` | Comma-separated Supabase Auth admin emails (optional) |
| `RATE_LIMIT_MAX_GREETINGS_PER_HOUR` | Worker Var / `.env` | Per-IP hourly creation limit (default `20`) |

---

## Build, Test & Cloudflare Workers Deployment

1. **Typecheck**:
   ```bash
   npm run typecheck
   ```
2. **Run automated tests**:
   ```bash
   npm test
   ```
3. **Build for production**:
   ```bash
   npm run build
   ```
4. **Configure Cloudflare Worker secrets**:
   ```bash
   npx wrangler login
   npx wrangler secret put SUPABASE_URL
   npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
   npx wrangler secret put ADMIN_PASSCODE
   npx wrangler secret put ADMIN_SESSION_SECRET
   ```
5. **Deploy**:
   ```bash
   npm run deploy
   ```
6. **Connect a Custom Domain**:
   - In the Cloudflare Dashboard, open **Workers & Pages -> seetha-jayanthi-2027 -> Settings -> Domains & Routes**.
   - Add your custom domain (e.g., `seethajayanthi2027.org`).
   - Update `APP_BASE_URL` in `wrangler.jsonc` to match your custom domain and redeploy.

---

## Troubleshooting

- **WhatsApp link preview shows old metadata**: WhatsApp caches Open Graph tags aggressively. Test with a newly created greeting token or append `?v=2` when testing.
- **Camera option doesn't open on desktop**: Ensure you are on `https://` (or `http://localhost`) and camera permissions are granted in your browser; otherwise, use the **Upload Photo** button.
- **Admin login returns 401**: Confirm `ADMIN_PASSCODE` and `ADMIN_SESSION_SECRET` are set in your Worker secrets or local environment.
