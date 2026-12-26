# Sonoma Window Cleaning (`sonoma-window-cleaning`)

GitHub-ready template: **React 19**, **Vite**, **React Router**, **Tailwind v4**, **shadcn/ui**, **TanStack Query**, **React Hook Form + Zod**, **Supabase Auth** (optional), **next-themes**, **Vitest**, and **GitHub Actions CI**. Deploy on **Vercel**.

## Quick start

```bash
npm install
npm run dev
```

| Command           | Description              |
| ----------------- | ------------------------ |
| `npm run dev`     | Dev server               |
| `npm run build`   | Production build         |
| `npm run lint`    | oxlint                   |
| `npm run test`    | Vitest (watch)           |
| `npm run test:run`| Vitest (CI)              |

## What's included

- **Routes:** `/`, `/about`, `/contact`, `/login`, `/dashboard` (protected), 404
- **Auth:** `AuthProvider`, email/password sign-in & sign-up, `ProtectedRoute`
- **Data:** `useProfile()` sample query (Supabase `auth.getUser()`)
- **Forms:** Contact (demo toast), Login (Supabase when configured)
- **UX:** Error boundary, Sonner toasts, light/dark/system theme
- **Env:** `src/env.ts` validates `VITE_*` (both Supabase vars required together)

## Environment variables

Copy `.env.example` → `.env.local`:

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `VITE_APP_NAME` | No | Brand name (default: Starter) |
| `VITE_SUPABASE_URL` | Pair | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Pair | Supabase anon key |

On **Vercel**, add the same `VITE_*` variables for Production (and Preview if needed). Never commit `.env.local`.

### Photo quote API (`/api/photo-quote`)

The photo quote option sends each building photo to `/api/photo-quote`. The server uses Grok vision to count each pane, note one- or two-story glass, and flag bushes, trees, or structures blocking a pane. Storefront photos use a lighter vision profile (smaller upload, low image detail, no reasoning pass) so single-shop quotes are usually faster; homes keep high detail. Counting also starts in the background when each photo is added. Add `XAI_API_KEY` in `.env.local` and in Vercel, then restart or redeploy.

### Quote & work order API (`/api/quote`)

The quote modal posts to `/api/quote` on the same domain (works on `www` and on `*.vercel.app`). `vercel.json` leaves `/api/*` routes alone; everything else is the Vite SPA.

**1. Supabase table**

1. Open [Supabase](https://supabase.com) → your project → **SQL**.
2. Paste and run `supabase/apply-quote-backend.sql` (or run `migrations/001_quotes.sql` then `002_quote_customer_details.sql`).

**2. Secrets (local + Vercel Production)**

Copy `.env.example` → `.env.local`, then set:

| Variable | Where | Description |
| -------- | ----- | ----------- |
| `SUPABASE_URL` | Server only | Project URL (same host as `VITE_SUPABASE_URL`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | **Project Settings → API → service_role** (never expose in the browser) |
| `SMTP_HOST` | Server only | `smtp.dreamhost.com` |
| `SMTP_PORT` | Server only | `587` |
| `SMTP_USER` | Server only | Mailbox that sends mail, e.g. `admin@sonomawindowcleaning.com` |
| `SMTP_PASS` | Server only | That mailbox password from DreamHost |
| `QUOTE_TO_EMAIL` | Server optional | Inbox for work orders (defaults to `admin@sonomawindowcleaning.com`) |
| `XAI_API_KEY` | Server only | Grok vision key for photo quotes. Create one at [console.x.ai](https://console.x.ai) |
| `PHOTO_QUOTE_MODEL` | Server optional | Vision model (defaults to `grok-4.7`) |

In **Vercel → sonoma-window-cleaning → Settings → Environment Variables**, add the same server variables for **Production**, then **Redeploy** the latest deployment so the function picks them up.

**3. Smoke test**

- Empty POST should return `400` (validation), not `404`.
- Before Supabase is configured: `503` + `Quote storage is not configured yet.`
- After Supabase only: `200` + `Quote saved.` and `emailed: false`.
- After SMTP too: `200` + work order message and `emailed: true`; check **Table Editor → quotes** and the office inbox.

Local dev uses the same handler via `vite.config.ts` middleware when you run `npm run dev`.

### Enable Supabase Auth

1. Create a project at [supabase.com](https://supabase.com).
2. **Authentication → Providers → Email** — enable email/password.
3. Copy URL + anon key into `.env.local` and Vercel.
4. Visit `/login` to sign up or sign in; `/dashboard` is protected.

## Vercel deploy

1. Push to GitHub.
2. **Import** repo in Vercel (framework: Vite).
3. Build: `npm run build`, output: `dist`.
4. Add env vars when using Supabase.
5. `vercel.json` provides SPA fallback for client-side routes.

## Starting a new project

You **do not** need to clone this template repo again for every app. Create a **new repository** from the template, then work in that repo only.

**Template repo:** [github.com/micah1120/react-vite-starter](https://github.com/micah1120/react-vite-starter)

### Option A — GitHub website

1. Open the template repo → **Use this template** → **Create a new repository**.
2. Name it (e.g. `my-cool-app`) and create it.
3. Clone and run:

```bash
git clone https://github.com/micah1120/my-cool-app.git
cd my-cool-app
npm install
cp .env.example .env.local   # optional: set VITE_APP_NAME, Supabase, etc.
npm run dev
```

4. Open the folder in Cursor and build your app there.

### Option B — GitHub CLI

Requires [GitHub CLI](https://cli.github.com/) (`gh auth login` once).

```bash
gh repo create my-cool-app --template micah1120/react-vite-starter --public --clone
cd my-cool-app
npm install
cp .env.example .env.local
npm run dev
```

### First steps in every new app

| Step | What to do |
|------|------------|
| Branding | `VITE_APP_NAME` in `.env.local` and `src/config/site.ts` |
| Nav / routes | `src/config/site.ts`, `src/App.tsx` |
| Backend later | Add Supabase keys to `.env.local` and Vercel |
| Deploy | Push to GitHub → import repo in [Vercel](https://vercel.com) |

### When to use the starter vs. an existing app

- **New product or side project** → create a repo **from the template** (options A or B).
- **This repo** (`react-vite-starter`) → maintain the template only; push improvements here so future apps get them.
- **Pulling template updates into an old app** → optional `git remote add template …` / merge; only if you want upstream boilerplate changes.

### Maintainer note

This repository is already marked as a **template repository** on GitHub. Edit the template here; use **Use this template** for each new project.

## Customize

- Branding & nav: `src/config/site.ts`
- Logo: `src/components/Logo.tsx`
- Routes: `src/App.tsx`
- shadcn: `npx shadcn@latest add <component>` (writes to `src/components/ui`)

## Project structure

```
src/
  components/   layout, forms, ui
  contexts/     AuthProvider
  hooks/        useProfile
  lib/          supabase, schemas, utils
  pages/        route screens
  providers/    Query, theme, auth shell
  env.ts        validated environment
```