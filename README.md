# Laravel for Go — Community Blog & Forum

> **My very first full-stack application built with [Laravel for Go (`go.laravel.com`)](https://laravel.com/go/docs).**

This repository is a hands-on exploration of **Laravel for Go** (`v0.2.0`) paired with **Inertia v3, React 19, TypeScript, Tailwind CSS v4, and PostgreSQL 17**. Rather than building a trivial "Hello World" tutorial, I built a complete developer blog & community forum with authentication, role-based moderation, Markdown authoring, voting, accepted solutions, author profiles, queued event notifications, webhook verification middleware, automated tests, and a rich realistic seeder.

![Forum Home Preview](docs/screenshots/home.png)

---

## What is Laravel for Go?

**Laravel for Go** brings Laravel's expressive, batteries-included developer experience to Go—giving you routing, typed request validation, an ORM with explicit eager loading, forward-only schema migrations, sessions, queues, events/listeners, durable workflows, Inertia.js SSR integration, and first-class HTTP feature testing inside a single compiled Go binary.

---

## My First Experience: Advantages & Inconveniences

Building a real application from scratch gave me a clear, honest picture of where **Laravel for Go** already shines and where the rough edges still are.

### Advantages (What I Loved)

- **Compile-Time Safety + Laravel Ergonomics:** Generic queries (`model.Query[models.Thread]()`), typed request validation (`r.Validate[ThreadInput]()`), typed route model binding (`model.FromRoute`), and typed event listeners catch typos and schema mismatches at compile time before code ever runs.
- **No Silent N+1 Queries:** Relationships are never lazy-loaded. You explicitly declare `.With("user", "category")` and `.WithCount("replies", "votes")`, which makes query performance predictable by default.
- **Native Performance & Concurrency:** A compiled Go server + background queue worker starts fast, uses very little memory, and handles bulk operations effortlessly—seeding **563 users, 124 articles, 435 comments, and 2,200+ votes** ran in **464 ms** on PostgreSQL 17, and the full 18-test feature suite runs in ~3 seconds.
- **Transaction-Safe Events & Queued Listeners:** Wrapping writes and `event.Dispatch(...)` inside `db.Transaction` automatically defers queued listeners (`laravel.ListenQueued`) until the transaction commits—avoiding classic dual-write bugs.
- **First-Class Testing Utilities:** `laraveltest.RefreshDatabase` (per-test rolled-back transactions), factories, `queuetest.New`, `eventtest.New`, and `AssertInertia` made testing end-to-end flows feel genuinely familiar coming from PHP Laravel.
- **Bundled Version-Matched Docs:** The framework ships complete Markdown documentation directly inside the Go module, making it easy to verify exact APIs for the installed version.
- **Clean Full-Stack Inertia v3 Integration:** Pairing a Go backend with React 19 + TypeScript + Tailwind CSS v4 + Vite Plus (`vp build` in ~2.5s) feels cohesive without writing a separate REST client layer.

### Inconveniences & Limitations (What Was Challenging)

- **Early-Stage Ecosystem (`v0.2.0`):** Compared to PHP Laravel, the third-party package ecosystem is still tiny. Many features you'd normally install in seconds in PHP (rich permissions packages, Spatie utilities, admin panels, audit packages) currently have to be built by hand.
- **Zero Auto-Discovery (Manual Wiring):** Every migration must be registered in `migrations.All`, every listener in `listeners.All`, every job in `jobs.All`, and every route/service explicitly wired in `bootstrap/app.go`. Forgetting one registration silently skips it until a test catches it.
- **Forward-Only Migrations:** There is no `down()` rollback method (`migrate:rollback` doesn't exist)—local schema iteration relies on `migrate:fresh`, and production changes require strict expand-and-contract forward migrations.
- **Go Boilerplate & Subtle API Differences from PHP Laravel:** Coming from Laravel PHP, it's easy to assume familiar signatures that differ in Go (for example, `Count()` returning `int`, `table.String("col")` without a length parameter, `Paginator.Items()`, or struct tag syntax like `model:"belongs_to,foreign_key=actor_id"`).
- **Hot-Reload Friction in Docker on Windows:** Running `air` + Vite SSR inside Docker Desktop over Windows bind mounts occasionally misses filesystem `inotify` events, requiring a quick `docker compose restart app` to pick up new Go routes or fresh SSR bundles.
- **Bleeding-Edge Toolchain Requirement:** `go.laravel.com v0.2.0` currently targets **Go 1.27** and Vite Plus, which means containerized development (`Docker Compose`) is almost mandatory if you don't want to manage bleeding-edge local runtimes on your host OS.

> **Overall Verdict:** Even at `v0.2.0`, Laravel for Go is surprisingly productive and fun to build with. For teams that love Laravel's architecture and Inertia's workflow—and want Go's static typing, low memory footprint, and concurrency—it is already a very compelling stack to watch closely.

---

## Features Implemented

- **Discussions & Categories:** Browse, search, paginate, and filter by category or sort mode (**Latest**, **Newest**, **Top Voted**, **Solved**, **Unanswered**).
- **Rich Markdown Authoring:** XSS-safe React Markdown renderer (fenced code blocks with language badge + one-click Copy, blockquotes, lists, safe links) plus a **Write / Preview** editor with formatting toolbar.
- **Community Interactions:** Thread upvoting, reply upvoting, quote-reply, accepted solution marking (with jump-to-solution anchor), and inline delete confirmations.
- **Transactional Data Integrity:** Reply creation and deletion run inside `db.Transaction`—automatically updating `last_replied_at` and clearing `solution_reply_id` if a solution reply is removed.
- **Queued Event Notifications:** `ReplyPosted` and `SolutionMarked` events trigger queued listeners (`laravel.ListenQueued`) to populate an in-app **Notifications Inbox** (`/notifications`) with live unread counts (skipping self-notifications).
- **Public Author Profiles:** `/users/{id}` displays member stats (threads, replies, total votes received, accepted solutions) and tabbed activity history.
- **Moderation & Auth:** Session authentication, admin pinning, thread locking, policy-based authorization (`auth.Authorize`), and SSR-safe Light/Dark mode toggle.
- **Hardened Webhooks Middleware:** Reusable HMAC-SHA256 signature verification & Redis/cache-backed idempotency middleware (`webhooks/`).
- **GitHub Actions CI:** Automated `go vet`, `go test -race` against PostgreSQL 17, TypeScript typecheck, and Vite production build.

![User Profile Preview](docs/screenshots/profile.png)

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Backend** | Go (`1.27`), Laravel for Go (`go.laravel.com v0.2.0`) |
| **Database** | PostgreSQL 17 (`pgx/v5`) |
| **Frontend** | Inertia.js v3, React 19, TypeScript, Tailwind CSS v4, Vite Plus |
| **Background Work** | Database Queue Worker (`queue:work`), Queued Event Listeners |
| **Dev & CI** | Docker Compose, Air live reload, GitHub Actions |

---

## Quick Start (Docker Compose)

```bash
git clone https://github.com/mohamedBrahimErrahmani/blog_laravel_go.git
cd blog_laravel_go
cp .env.example .env
docker compose up -d --build
```

Seed the database with **563 users, 124 articles, 435 comments, and 2,200+ votes**:

```bash
docker compose exec app go run . migrate:fresh --force
docker compose exec app go run . db:seed --force
```

Open **http://localhost:8001/** in your browser.

### Demo Credentials
- **Admin:** `admin@example.com` / `password`
- **Member:** `test@example.com` / `password`

---

## Running Tests & Checks

```bash
# Backend static analysis & feature tests (PostgreSQL 17)
docker compose exec app go vet ./...
docker compose exec app go test -v ./...

# Frontend typecheck, formatting/lint & production build
docker compose exec app npm run types:check
docker compose exec app npm run check
docker compose exec app npm run build
```

---

## License

Open-sourced under the [MIT license](LICENSE.md).
