# N-Tech Offline Demo

A local-only copy of N-Tech for exploring its courses, practice exercises, community, projects, profiles, and moderation UI. It uses seeded sample data and makes no Supabase or other application-data requests.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```powershell
npm install
npm run dev
```

Open http://localhost:3000. No `.env.local`, Supabase project, database setup, or internet connection for application data is required. After npm dependencies are installed, the app itself runs locally.

The demo starts signed in as **Demo Learner** (admin) so protected areas can be checked immediately. If you sign out, sign back in with `demo@ntech.local` and any non-empty password. You can also create a local demo account. Forms, course completion, posts, comments, likes, project requests, profile edits, reports, and moderation changes operate against in-memory sample data; restarting the dev server restores the starter data.

## Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

## Project structure

- `src/app/` — application routes and layouts
- `src/features/` — authentication UI, courses, exercises, community, projects, profile, and moderation
- `src/lib/offline/` — seeded local data and the in-memory data/auth adapter
- `tests/` — unit tests

The SQL schema and architecture documents are retained from the online source project for reference only. This offline copy does not connect to or require Supabase.
