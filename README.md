# Smart Portfolio

My portfolio site, with the admin panel that runs it. Projects, posts, skills, profile and resume
are all edited in the browser, so publishing never needs a code change or a redeploy.

Built by [Akram Hossain Tanveer](https://github.com/ImTanveerr) with Next.js 16, React 19,
TypeScript, PostgreSQL and Prisma 7.

## What's in it

**Public site**

- Projects with case-study write-ups, and a Markdown blog with syntax highlighting. Both filter by tag.
- Contact form with a honeypot, per-sender and overall rate limits, an admin inbox and email alerts.
- Live demos: a double-booking race run as real database transactions (`/demo/double-booking`), and
  the admin to-do list and calendar on in-memory sample data (`/demo/admin`).
- Optional AI assistant (`/ask`) that answers visitors' questions from the site's public content.
- Per-page metadata, share-card images, JSON-LD, sitemap, dark mode and reduced-motion support.

**Admin panel** (`/admin`)

- Create, edit, order and publish projects and posts, with image and PDF upload to Cloudinary.
- Build extra home page sections (experience, education, certifications, testimonials or your own)
  with a timeline, cards or quotes layout, and reorder or hide them.
- A to-do list that understands plain text: `Send proposal tomorrow 3pm #work urgent` becomes a
  dated, timed, tagged, high-priority task.
- A calendar over the same tasks, with recurring series, a workload heatmap and conflict detection.
- One-click export of all content as JSON, and a command that restores it into an empty database.

## How it works

```mermaid
flowchart LR
  V[Visitor] --> C[Cached pages]
  C -. hourly refresh .-> DB[(PostgreSQL)]
  A[Admin] --> S[Server Actions]
  S -->|check session, validate with Zod| DB
  S -->|clear cache| C
  A -->|images, PDF| CL[Cloudinary]
```

### Decisions worth explaining

**Public pages are cached, not rendered per request.** They used to query the database on every
visit, so when the database went away the whole site returned errors. Now pages are prerendered and
refreshed in the background, and a failed refresh leaves the last good copy in place. Admin edits
clear the cache, so changes still show up straight away.

**Tag filtering runs in the browser.** Reading `?tag=` on the server would make the list pages
dynamic again. The lists are short, so filtering on the client is instant and the links can still
be shared.

**Authorization is checked twice.** `src/proxy.ts` guards the `/admin` routes, and every admin
Server Action checks the session itself, because actions can be called without visiting the page.

**Rate limits count database rows.** Serverless instances don't share memory, so an in-process
counter would reset constantly. Counting recent rows needs no extra service.

**Sign-in is limited by address, not by account.** Five failed attempts block an address for 15
minutes. Locking the account instead would let a stranger lock out the real admin.

**The demo reuses the admin components.** The to-do list and calendar get their actions from React
context, so the public demo swaps the Server Actions for in-memory ones instead of copying the UI.

**The assistant only sees public content.** Its prompt is built from published data, so it has no
drafts, messages or contact details to leak. Daily and per-visitor limits cap what it can cost.

**Recurring tasks are stored as real rows** up to 30 days ahead, so one occurrence can be edited or
completed without affecting the rest of the series.

## Run it locally

Needs Node 22+, pnpm, and a PostgreSQL database. Image and PDF uploads also need a free Cloudinary account.

```bash
pnpm install
cp .env.example .env         # then fill in the values
pnpm prisma migrate deploy   # create the tables
pnpm db:seed                 # create the admin user from .env
pnpm db:seed-skills          # optional: starter skills
pnpm dev
```

Open http://localhost:3000, and sign in at `/admin/login`.

Email alerts (Resend) and the assistant (Claude API) stay off until their keys are set; see
`.env.example`.

| Command                  | What it does                                          |
| ------------------------ | ----------------------------------------------------- |
| `pnpm db:restore <file>` | Load an admin export into an empty, migrated database |
| `pnpm test`              | Unit tests (Node's built-in test runner)              |
| `pnpm typecheck`         | TypeScript, no output                                 |
| `pnpm lint`              | ESLint                                                |
| `pnpm format`            | Format everything with Prettier                       |
| `pnpm build`             | Applies migrations, then builds                       |

CI runs the tests, type check, lint, format check and build on every pull request, building against an empty PostgreSQL database.

## Layout

```
src/
  app/
    (public)/        public pages
    admin/           admin panel
    api/             auth, uploads, resume, assistant
  components/
    site/            public site: layout, home, projects, blog, shared
    admin/           admin: content, sections, tasks, messages, fields, shared
    demo/            live demos
    theme/           dark mode
    ui/              shadcn primitives
  lib/
    actions/         Server Actions (nearly all writes)
    auth/            sign-in, admin check, rate limits
    content/         public page queries, tags, backup
    site/            site settings, demos, assistant
    tasks/           to-do and calendar logic
    services/        Cloudinary and email
  hooks/
prisma/              schema, migrations, seeds, restore
tests/               unit tests
docs/                the original project plan
```
