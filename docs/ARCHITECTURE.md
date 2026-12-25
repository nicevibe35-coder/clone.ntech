# N-Tech (Next.js build): architecture, decisions and plan

Status: Stage 1 of 6 complete (design and database). No application code has been generated or run yet.
Owner decisions so far: new Next.js project in its own folder; scope = auth/profiles/roles, learn tracks and progress, community feed and projects, admin and moderation, courses and coding exercises; advertising = consent banner and ad slots, no ad code.

## 1. What is blocking verification right now

| Need | Status in this session | Effect |
|---|---|---|
| Install packages (`npm install`) | Refused: npm registry unreachable | Cannot create the Next.js app, cannot run TypeScript, ESLint, the build or tests |
| Run PostgreSQL | No server available (`psql` client only) | Cannot execute `database/supabase-schema-and-rls.sql` |
| Supabase project | No access | Cannot test RLS or auth against a real database |

Fix: enable package installs in your network settings and start a new chat, or run the checks locally (the commands are in section 7). Until then, every file is written but **unverified**, and the report will say so.

## 2. Architecture decisions

| # | Decision | Reason |
|---|---|---|
| A1 | Next.js App Router, TypeScript strict, Tailwind CSS | As the brief requires |
| A2 | Supabase SSR helpers (`@supabase/ssr`) with cookies; middleware refreshes sessions | Recommended pattern for App Router; sessions survive server rendering |
| A3 | Server Components by default; Client Components only for forms, the code editor and interactive lists | Brief asks to minimise client JavaScript |
| A4 | Mutations through Server Actions for forms, Route Handlers for the exercise checker | Server Actions validate and check auth on the server; the checker needs a stable endpoint |
| A5 | Every input validated on the server with a schema library (Zod) | Brief requires server-side validation; the browser is never trusted |
| A6 | Authorisation in Postgres RLS plus server checks; roles only changed by `set_member_role()` | Brief: never trust user-supplied roles or IDs |
| A7 | Typed child tables for likes, comments and reports (no polymorphic `target_kind` + `target_id`) | Foreign keys and cascades work; orphan rows are impossible. This is a deliberate change from the existing repo |
| A8 | Graded answer keys live in `exercise_checks`, which clients cannot read. Practice checks may run in the browser and are not secret | Brief: answers must not reach the browser where they matter. Practice checks are visible to the learner by nature |
| A9 | Public content (courses, blog-style pages) is statically rendered with revalidation; personal pages are dynamic and uncached | Brief: never cache private data across sessions |
| A10 | Ads are behind a consent check and a config flag; nothing loads from ad networks | Brief: no fake ads, no approval claims |

## 3. Project layout (planned)

```
ntech-next/
  database/supabase-schema-and-rls.sql   (done)
  docs/ARCHITECTURE.md                   (this file)
  src/
    app/                 routes (App Router), error and not-found pages
    features/
      auth/              sign-up, sign-in, reset, session helpers
      profiles/          profile view and edit, avatar upload
      courses/           tracks, lessons, progress
      exercises/         editor, checker route, attempts
      community/         posts, comments, likes, projects, join requests, reports
      admin/             members, moderation, audit view
      legal/             terms, privacy, cookie policy, acceptable use, contact
      consent/           consent banner and preferences
      ads/               slot components and config (no ad code)
    lib/
      supabase/          server, browser and middleware clients
      validation/        Zod schemas shared by actions and routes
      config/            site config and feature flags
    components/ui/       buttons, inputs, dialogs, skeletons
  tests/                 unit, RLS, auth and end-to-end tests
```

## 4. Phases

| Stage | Content | Verifiable here? |
|---|---|---|
| 1. Design and database | Architecture, consolidated SQL with RLS | Written. Not executed |
| 2. Project foundation | Next.js scaffold, strict TS, ESLint, Tailwind, Supabase clients, middleware, config | Needs packages |
| 3. Auth and profiles | Sign-up, sign-in, sign-out, reset, verification, protected routes, profile edit, avatar upload | Needs packages and Supabase |
| 4. Courses and exercises | Track and lesson pages, progress, exercise editor, server checker | Needs packages and Supabase |
| 5. Community and admin | Feed, comments, likes, projects, join requests, reports, moderation, audit view | Needs packages and Supabase |
| 6. Legal, consent, ads readiness, SEO, tests, ZIP | Legal pages (drafts for review), consent banner, ad slots, metadata, sitemap, all test suites, README | Needs packages and Supabase |

Each stage ends with: type check, lint, tests and a build, recorded in a status file. Nothing is called "working" until those have run.

## 5. Risks and how the design handles them

| Risk | Where it could happen | Mitigation |
|---|---|---|
| Members promote themselves to admin | `profiles.role` | Trigger blocks direct role change; only `set_member_role()` (admin-checked, audited) can change it; last admin cannot be removed |
| Reading other people's private data | Any table | RLS on all 14 public tables; `anon` cannot write anything except public reads |
| Answer keys leaked | `exercise_checks` | No client policies; revoked privileges; only the server reads it |
| Running untrusted code on the server | Exercise checker | **Open risk, see section 6** |
| Username clash breaks sign-up | Profile trigger | Falls back to a generated username |
| Hidden content edited or hidden by its author | Posts, comments, projects | Trigger: only staff may change `hidden`; authors cannot change authorship |
| Oversized uploads or wrong file types | Avatars bucket | Bucket limits (2 MB, PNG/JPEG/WebP) and folder-per-user policies |
| Spam reports or joins | Reports, join requests | Unique join per user and project; rate limiting is planned (stage 5) |
| Migration breaks existing data | Re-runs of the SQL | Idempotent statements; the file lists what is not safe to re-run |

## 6. Open decisions (need your answer before stage 4)

1. **Exercise checking.** Running a learner's JavaScript on our server is the riskiest part of the product. Options:
   - (a) Practice checks run in the browser, inside a sandboxed iframe. The checks ship with the page, so a learner can read them. Fine for practice; not fine for graded results.
   - (b) Graded checks run on the server inside an isolated worker with a time and memory limit and no network or file access. Secure for grading, but hard to make fully safe, and it needs its own review.
   - (c) Mix: practice exercises use (a) for HTML, CSS and JavaScript; any graded or certificate check uses (b), added later.
   **Recommendation: (c), with (b) deferred.** The server runs no learner code for the MVP, and nothing graded depends on a browser check.
2. **Courses.** The brief lists about 14 subjects (HTML/CSS, JavaScript, React, Vue, Angular, Git and GitHub, Node, Next, Supabase, Firebase, deployment, Three.js and more). Writing all of that is a content project, not an app task. Recommendation: build the course engine with one complete track per subject, starting with HTML/CSS, JavaScript and Git. Each subject is reviewed for accuracy before publishing.
3. **Email verification at launch.** Required by the brief. It must be turned on in Supabase Auth; the sign-up code will show the "check your email" state.
4. **Hosting.** Not decided in this build. The app is static-friendly, so any static host works; the earlier recommendation (Vercel for now) still applies.

## 7. Checks to run locally once packages install

```
npm install
npm run typecheck    # tsc --noEmit (strict)
npm run lint         # eslint
npm test             # unit and integration tests
npm run build        # production build
```

Database: run `database/supabase-schema-and-rls.sql` in a development project's SQL editor, then run the RLS test suite (planned in stage 6).

## 8. What you must do (no AI can)

- Create a Supabase project for development and one for production; copy the URL and anon key into `.env.local` (never commit it).
- Keep the service-role key out of the browser and out of chat. It is needed only on the server.
- Set the site URL and redirect URLs in Supabase Auth.
- Decide on email verification and the exercise-checking option (section 6).
- Review every legal page with a qualified professional before publishing. The drafts will be marked as drafts.
