package seeders

import (
	"context"
	"fmt"
	"math/rand/v2"
	"time"

	laravel "go.laravel.com"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
)

const (
	totalUsers   = 563
	totalThreads = 124
)

var All = []laravel.Seeder{
	{Name: "database", Run: database, WithoutEvents: true},
}

var firstNames = []string{
	"Ada", "Alan", "Grace", "Linus", "Margaret", "Ken", "Rob", "Barbara", "Donald", "Leslie",
	"Nadia", "Karim", "Youssef", "Sofia", "Liam", "Maya", "Noah", "Amira", "Omar", "Elena",
	"Lucas", "Hana", "Tariq", "Chloe", "Sami", "Zara", "Felix", "Ines", "Rayan", "Claire",
	"Mateo", "Leila", "Victor", "Amina", "Hugo", "Salma", "Daniel", "Farah", "Arthur", "Mila",
	"Rami", "Noor", "Theo", "Kenza", "Julian", "Yasmine", "Oscar", "Lina", "Elias", "Dalia",
}

var lastNames = []string{
	"Lovelace", "Turing", "Hopper", "Torvalds", "Hamilton", "Thompson", "Pike", "Liskov", "Knuth", "Lamport",
	"Benali", "Mansouri", "Haddad", "Moreau", "Patel", "Nakamura", "Silva", "Kowalski", "Lindqvist", "Bauer",
	"Okafor", "Reyes", "Chen", "Khoury", "Diallo", "Fernandez", "Rossi", "Sato", "Novak", "Alvarez",
	"Rahmani", "Cherif", "Boudiaf", "Martin", "Dubois", "Muller", "Kim", "Singh", "Costa", "Berg",
}

type articleSeed struct {
	categoryIdx int
	title       string
	body        string
}

var articleTemplates = []articleSeed{
	{
		categoryIdx: 1,
		title:       "Structuring resource handlers and sub-resources in Laravel for Go",
		body:        "## Context\n\nAs a codebase grows past 20 endpoints, keeping every handler cohesive becomes critical.\n\n```go\nfunc Store(r *web.Request) *web.Response {\n\tthread, err := model.FromRoute[models.Thread](r, \"thread\")\n\tif err != nil {\n\t\treturn web.Fail(err)\n\t}\n\treturn web.RedirectRoute(\"threads.show\", \"thread\", thread.ID)\n}\n```\n\n- Keep CRUD verbs (`Index`, `Create`, `Store`, `Show`, `Edit`, `Update`, `Destroy`) inside the main package.\n- Extract state transitions like `lockedthreads` or `replyvotes` into focused sub-resource packages.\n\nHow are you organizing cross-cutting actions in production?",
	},
	{
		categoryIdx: 1,
		title:       "Zero-overbooking concurrency patterns with PostgreSQL 17 FOR UPDATE",
		body:        "## Row-Level Serialization\n\nWhen hundreds of clients race for the same seat or stock counter, application-level caches aren't enough—**PostgreSQL must be the final authority**.\n\n```sql\nBEGIN;\nSELECT id, capacity_total, capacity_reserved\nFROM slots\nWHERE id = $1\nFOR UPDATE;\n\nUPDATE slots\nSET capacity_reserved = capacity_reserved + 1\nWHERE id = $1 AND capacity_reserved + 1 <= capacity_total;\nCOMMIT;\n```\n\n> Always pair row locks with a database `CHECK (capacity_reserved <= capacity_total)` constraint as defense-in-depth.",
	},
	{
		categoryIdx: 2,
		title:       "Inertia v3 `<Form>` vs `useForm` — when to choose each",
		body:        "In **Inertia v3**, the declarative `<Form>` component handles CSRF, validation error mapping, `processing` state, and `resetOnSuccess` automatically.\n\n```tsx\n<Form action=\"/threads\" method=\"post\" resetOnSuccess>\n  {({ errors, processing }) => (\n    <button disabled={processing}>\n      {processing ? 'Publishing...' : 'Publish'}\n    </button>\n  )}\n</Form>\n```\n\n1. Use `<Form>` for standard create/edit screens.\n2. Reach for `useForm` only when you need custom client-side transformations or multi-step wizard state.",
	},
	{
		categoryIdx: 2,
		title:       "Dark mode without FOUC in Tailwind CSS v4 + Inertia SSR",
		body:        "Tailwind CSS v4 defaults `dark:` utilities to `prefers-color-scheme`. To support an explicit **Light / Dark toggle** without flashing white on reload:\n\n```css\n@import 'tailwindcss';\n@custom-variant dark (&:where(.dark, .dark *));\n```\n\nAdd a tiny synchronous `<script>` in `<head>` that reads `localStorage.theme` before first paint, then hydrate your React toggle inside `useEffect` so SSR and client HTML match identically.",
	},
	{
		categoryIdx: 1,
		title:       "Reliable async side-effects with the Transactional Outbox Pattern",
		body:        "Writing to PostgreSQL and publishing to RabbitMQ/Redis in two separate steps creates a dual-write race whenever the process crashes between them.\n\n### Recommended Flow\n- Commit your domain record and an `outbox_events` row in the **same PostgreSQL transaction**.\n- Poll pending rows with `FOR UPDATE SKIP LOCKED` in a lightweight relay worker.\n- Make every consumer **idempotent** using a unique `processed_events(consumer, event_id)` key.",
	},
	{
		categoryIdx: 4,
		title:       "How do you test queued listeners without slowing down CI?",
		body:        "I have listeners registered via `laravel.ListenQueued` that create notifications and send emails.\n\n```go\nqueued := queuetest.New(client)\nclient.ActingAs(&user).Post(\"/threads/1/replies\", values)\nqueued.AssertPushed(func(job queuetest.Job[listeners.NotifyThreadAuthorOfReply]) bool {\n\treturn job.Job.AuthorID == user.ID\n})\n```\n\nShould we test the HTTP dispatch with `queuetest.New` and invoke the listener job separately via `client.Attempt(...)`?",
	},
	{
		categoryIdx: 3,
		title:       "Show & Tell: High-concurrency appointment booking engine architecture",
		body:        "We just finished designing **Slotly**, a multi-tenant appointment booking platform handling instant bookings, temporary holds, FIFO waiting lists, and QR check-in.\n\n### Highlights\n- Shared-schema PostgreSQL 17 multi-tenancy with strict tenant scoping\n- Redis-backed Prometheus metrics (`promphp` + Grafana dashboards)\n- Structured JSON logs shipped via Grafana Alloy to Loki\n\nWould love feedback on our hold-expiration sweeper strategy!",
	},
	{
		categoryIdx: 0,
		title:       "Monthly Community Check-In: What are you shipping this week?",
		body:        "Drop a quick update on what you are building, debugging, or learning right now!\n\n- Share links, architecture diagrams, or benchmarks.\n- Ask for code reviews or UI critiques.\n- Celebrate recent launches and merged PRs.",
	},
	{
		categoryIdx: 1,
		title:       "Avoiding deadlocks when locking multiple rows in Go + PostgreSQL",
		body:        "Whenever a reschedule or transfer touches **two rows** (source slot and target slot), concurrent opposite-direction requests can trigger PostgreSQL `40P01` deadlocks.\n\n```go\nif sourceID > targetID {\n\tsourceID, targetID = targetID, sourceID\n}\n```\n\nSorting lock target IDs deterministically before executing `SELECT ... FOR UPDATE` guarantees a cycle-free lock acquisition graph.",
	},
	{
		categoryIdx: 4,
		title:       "Why does `db.Transaction` wait to dispatch events until commit?",
		body:        "I noticed that calling `event.Dispatch` inside `db.Transaction` didn't trigger my queued listener when a later query returned an error.\n\nIs that automatic out-of-the-box in `go.laravel.com`, or do I need to pass a special option?",
	},
	{
		categoryIdx: 2,
		title:       "Building an XSS-safe Markdown renderer in React without heavy bundles",
		body:        "Instead of piping HTML strings into `dangerouslySetInnerHTML`, parsing Markdown straight into **React JSX elements** eliminates HTML-injection bugs by construction.\n\n- Validate link protocols strictly (`https://`, `http://`, or relative `/`).\n- Render fenced code blocks with a clean language badge and one-click copy button.\n- Keep bundle size under `6 KB` gzipped.",
	},
	{
		categoryIdx: 3,
		title:       "Showcase: Real-time observability stack with Prometheus, Loki & Grafana Alloy",
		body:        "We replaced deprecated Promtail with **Grafana Alloy** to collect container JSON logs and OpenTelemetry traces in a single lightweight collector.\n\n```yaml\nservices:\n  prometheus:\n    image: prom/prometheus:latest\n  grafana:\n    image: grafana/grafana:latest\n```\n\nDashboards cover API p95/p99 latency, PostgreSQL connection saturation, Redis hit ratio, and RabbitMQ DLQ depth.",
	},
	{
		categoryIdx: 1,
		title:       "Preventing N+1 queries with `With` and `WithCount` in model builders",
		body:        "Because Laravel for Go never lazy-loads relationships, every N+1 query is prevented up front—and `WithCount` keeps index pages fast:\n\n```go\nthreads, err := model.Query[models.Thread]().\n\tWith(\"user\", \"category\").\n\tWithCount(\"replies\", \"votes\").\n\tOrderByDesc(\"last_replied_at\").\n\tPaginate(r, r.Page(15))\n```\n\nPair pagination with a deterministic tie-breaker like `OrderByDesc(\"id\")` so rows never jump between pages.",
	},
	{
		categoryIdx: 4,
		title:       "Best way to sort paginated threads by relationship count?",
		body:        "I want a **Top Voted** tab on our discussions page sorted by the number of rows in `thread_votes`.\n\nShould I denormalize a `votes_count` column onto `threads`, or use `OrderBySubDesc` with a scalar `db.Table(\"thread_votes\")` subquery?",
	},
	{
		categoryIdx: 0,
		title:       "Tips for writing clear, actionable engineering ADRs",
		body:        "Good **Architecture Decision Records** save months of repeated debates:\n\n1. State the concrete **Context** and constraints.\n2. Document the chosen **Decision** unambiguously.\n3. List **Rejected Alternatives** and honest trade-offs/consequences.\n\nKeep each ADR under one page so engineers actually read it during onboarding.",
	},
	{
		categoryIdx: 2,
		title:       "Vite Plus + Rolldown production build timings on a TypeScript React app",
		body:        "Switching our Inertia v3 frontend to **Vite Plus (`vp build`)** brought full production builds down to ~2.5 seconds and formatting/linting (`vp check`) under 700ms across 25+ TypeScript files.\n\nHave you tried running SSR builds in CI with `npm run build:ssr`?",
	},
}

var replyTemplates = []string{
	"Great breakdown! We followed this exact approach in production and saw p99 latency drop by nearly **40%** under peak traffic.",
	"One subtle detail worth adding: always pair `OrderByDesc(\"created_at\")` with a unique tie-breaker like `OrderByDesc(\"id\")` so cursor/offset pagination stays deterministic.",
	"```go\nerr := db.Transaction(r, func(ctx context.Context) error {\n\t// All model writes + event.Dispatch share this transaction\n\treturn model.Save(ctx, &record)\n})\n```\nWrapping the write and event dispatch together completely solved our race condition.",
	"Thanks for sharing this! The inline `Write / Preview` workflow with fenced code blocks makes reviewing snippets so much easier.",
	"> Keep standard CRUD actions in the resource package and extract focused sub-resources for state transitions.\n\nThis single convention kept our `routes/web.go` readable even after 60+ routes.",
	"We benchmarked `OrderBySubDesc` on PostgreSQL 17 with a composite index on `(thread_id, user_id)` and it ran in under `2ms` for 100k rows—no denormalized counter drift to worry about!",
	"Confirmed—inside `db.Transaction`, `go.laravel.com` holds events and queued jobs until the commit succeeds, and discards them automatically on rollback.",
	"Using `queuetest.New(client)` in HTTP feature tests and `client.Attempt(job)` for direct listener tests gives fast, deterministic CI runs with zero flakiness.",
	"Make sure your `fonts.bunny.net` stylesheet includes `&display=swap` so users on slower connections never see invisible text while web fonts download.",
	"Adding a `CHECK` constraint directly in PostgreSQL saved us from a subtle edge case during a load test spike. Defense-in-depth always pays off.",
	"Love the clean UI! Having clickable author profiles with accepted solution stats really encourages helpful answers.",
	"Have you also enabled `pg_stat_statements` in local Docker Compose? Catching slow queries early in dev is a game changer.",
}

var titlePrefixes = []string{
	"",
	"Deep Dive: ",
	"Guide: ",
	"Production Lesson: ",
	"Pattern: ",
	"Question: ",
	"RFC: ",
	"Benchmarking: ",
}

func database(ctx context.Context) error {
	rng := rand.New(rand.NewPCG(20261208, 124563))
	now := time.Now().UTC()

	// 1. Seed 563 users total (Admin + Test User + 561 community members).
	// Reuse the hashed password from Admin so seeding 563 users runs in < 1 second.
	admin, err := factories.User.State(factories.Admin).Create(ctx, func(user *models.User) {
		user.Name = "Admin User"
		user.Email = "admin@example.com"
	})
	if err != nil {
		return err
	}

	member, err := factories.User.Create(ctx, func(user *models.User) {
		user.Name = "Test User"
		user.Email = "test@example.com"
		user.Password = admin.Password
	})
	if err != nil {
		return err
	}

	users := make([]models.User, 0, totalUsers)
	users = append(users, admin, member)

	extraUsers := make([]models.User, 0, totalUsers-2)
	for i := 3; i <= totalUsers; i++ {
		first := firstNames[(i-3)%len(firstNames)]
		last := lastNames[((i-3)/len(firstNames)+(i-3)*7)%len(lastNames)]
		joinedAt := now.Add(-time.Duration(rng.IntN(365*24)) * time.Hour)
		verifiedAt := joinedAt.Add(5 * time.Minute)
		extraUsers = append(extraUsers, models.User{
			Name:            fmt.Sprintf("%s %s", first, last),
			Email:           fmt.Sprintf("user%03d@slotly-demo.dev", i),
			EmailVerifiedAt: &verifiedAt,
			Password:        admin.Password,
			IsAdmin:         i <= 6,
			CreatedAt:       joinedAt,
			UpdatedAt:       joinedAt,
		})
	}

	for start := 0; start < len(extraUsers); start += 100 {
		end := min(start+100, len(extraUsers))
		chunk := extraUsers[start:end]
		if err := model.CreateMany(ctx, chunk); err != nil {
			return fmt.Errorf("seed users chunk %d: %w", start, err)
		}
		users = append(users, chunk...)
	}

	// 2. Seed 5 forum categories.
	categories := []models.Category{
		{Name: "General", Slug: "general", Description: new("Community news, introductions, and open discussion."), Color: "indigo"},
		{Name: "Go & Backend", Slug: "go-backend", Description: new("Laravel for Go handlers, models, queues, and architecture."), Color: "sky"},
		{Name: "Inertia & React", Slug: "inertia-react", Description: new("Frontend patterns with Inertia v3, React, TypeScript, and Tailwind."), Color: "emerald"},
		{Name: "Showcase", Slug: "showcase", Description: new("Share what you are building and get feedback."), Color: "amber"},
		{Name: "Help & Q&A", Slug: "help-qa", Description: new("Ask questions and mark accepted solutions."), Color: "rose"},
	}
	if err := model.CreateMany(ctx, categories); err != nil {
		return fmt.Errorf("seed categories: %w", err)
	}

	// 3. Seed exactly 124 articles (threads).
	threads := make([]models.Thread, 0, totalThreads)

	threads = append(threads, models.Thread{
		UserID:        admin.ID,
		CategoryID:    categories[0].ID,
		Title:         "Welcome to the Forum — Read This First",
		Body:          "## Welcome to the Community!\n\nBrowse topics on the left, format snippets with **Markdown**, upvote helpful discussions and replies, and mark accepted solutions in **Help & Q&A**.\n\n```go\n// Clean, idiomatic Laravel for Go\nroute.Get(\"/\", threads.Index).Name(\"home\")\n```\n\n> Tip: Try switching between **Light** and **Dark** mode in the top bar or checking your **Notifications** inbox.",
		IsPinned:      true,
		LastRepliedAt: now,
		CreatedAt:     now.Add(-60 * 24 * time.Hour),
		UpdatedAt:     now,
	})

	threads = append(threads, models.Thread{
		UserID:        member.ID,
		CategoryID:    categories[1].ID,
		Title:         "Best practices for structuring resource handlers in Laravel for Go?",
		Body:          "I am building a medium-sized web app and wondering when to extract sub-resource handlers vs keeping actions in the main resource package.\n\nSpecifically, how do you handle actions like **voting**, **locking**, and **marking solutions**?",
		LastRepliedAt: now.Add(-5 * time.Minute),
		CreatedAt:     now.Add(-48 * time.Hour),
		UpdatedAt:     now.Add(-5 * time.Minute),
	})

	for i := 2; i < totalThreads; i++ {
		tpl := articleTemplates[(i-2)%len(articleTemplates)]
		cycle := (i - 2) / len(articleTemplates)
		prefix := titlePrefixes[cycle%len(titlePrefixes)]
		title := tpl.title
		if cycle > 0 {
			title = fmt.Sprintf("%s%s (#%d)", prefix, tpl.title, i+1)
		}

		author := users[rng.IntN(len(users))]
		createdAt := now.Add(-time.Duration(1+rng.IntN(60*24)) * time.Hour)
		threads = append(threads, models.Thread{
			UserID:        author.ID,
			CategoryID:    categories[tpl.categoryIdx].ID,
			Title:         title,
			Body:          tpl.body,
			IsPinned:      i == 2,
			IsLocked:      i%19 == 0,
			LastRepliedAt: createdAt,
			CreatedAt:     createdAt,
			UpdatedAt:     createdAt,
		})
	}

	if err := model.CreateMany(ctx, threads); err != nil {
		return fmt.Errorf("seed threads: %w", err)
	}

	// 4. Seed comments (replies) for threads (~106 answered, ~18 unanswered).
	allReplies := make([]models.Reply, 0, 520)
	threadReplyIndices := make(map[int][]int, totalThreads)

	// Guaranteed first solution reply on thread #2.
	allReplies = append(allReplies, models.Reply{
		ThreadID:  threads[1].ID,
		UserID:    admin.ID,
		Body:      "Keep standard CRUD actions (`Index`, `Create`, `Store`, `Show`, `Edit`, `Update`, `Destroy`) in the resource package, and extract focused sub-resource packages like `lockedthreads`, `threadvotes`, or `replyvotes` for state transitions.",
		CreatedAt: now.Add(-5 * time.Minute),
		UpdatedAt: now.Add(-5 * time.Minute),
	})
	threadReplyIndices[1] = append(threadReplyIndices[1], 0)

	for i := 0; i < len(threads); i++ {
		if i == 1 {
			// Add 2 more discussion replies on thread #2.
			for k := 0; k < 2; k++ {
				replier := users[2+rng.IntN(len(users)-2)]
				ts := now.Add(-time.Duration(4-k) * time.Minute)
				idx := len(allReplies)
				allReplies = append(allReplies, models.Reply{
					ThreadID:  threads[i].ID,
					UserID:    replier.ID,
					Body:      replyTemplates[rng.IntN(len(replyTemplates))],
					CreatedAt: ts,
					UpdatedAt: ts,
				})
				threadReplyIndices[i] = append(threadReplyIndices[i], idx)
			}
			continue
		}

		// Leave ~15% of threads unanswered so the Unanswered tab is populated.
		if i > 3 && i%7 == 0 {
			continue
		}

		replyCount := 2 + rng.IntN(5) // 2..6 comments per thread
		baseTime := threads[i].CreatedAt
		for k := 0; k < replyCount; k++ {
			replier := users[rng.IntN(len(users))]
			offset := time.Duration(15*(k+1)+rng.IntN(180)) * time.Minute
			ts := baseTime.Add(offset)
			if ts.After(now) {
				ts = now.Add(-time.Duration(replyCount-k) * time.Minute)
			}
			idx := len(allReplies)
			allReplies = append(allReplies, models.Reply{
				ThreadID:  threads[i].ID,
				UserID:    replier.ID,
				Body:      replyTemplates[(i+k+rng.IntN(len(replyTemplates)))%len(replyTemplates)],
				CreatedAt: ts,
				UpdatedAt: ts,
			})
			threadReplyIndices[i] = append(threadReplyIndices[i], idx)
		}
	}

	for start := 0; start < len(allReplies); start += 100 {
		end := min(start+100, len(allReplies))
		if err := model.CreateMany(ctx, allReplies[start:end]); err != nil {
			return fmt.Errorf("seed replies chunk %d: %w", start, err)
		}
	}

	// 5. Update last_replied_at and mark ~45% of answered threads as Solved.
	for i := range threads {
		indices := threadReplyIndices[i]
		if len(indices) == 0 {
			continue
		}

		latest := allReplies[indices[len(indices)-1]]
		threads[i].LastRepliedAt = latest.CreatedAt
		threads[i].UpdatedAt = latest.CreatedAt

		if i == 1 || (i > 1 && i%2 == 0) {
			solutionID := allReplies[indices[0]].ID
			threads[i].SolutionReplyID = &solutionID
		}

		if err := model.Save(ctx, &threads[i]); err != nil {
			return fmt.Errorf("update thread %d: %w", threads[i].ID, err)
		}
	}

	// 6. Seed thread votes (distinct users per thread via strided offset).
	threadVotes := make([]models.ThreadVote, 0, 1200)
	for i, th := range threads {
		voteCount := rng.IntN(18)
		if i < 6 {
			voteCount = 12 + rng.IntN(20)
		}
		startOffset := rng.IntN(len(users))
		for v := 0; v < voteCount; v++ {
			voter := users[(startOffset+v*13)%len(users)]
			ts := th.CreatedAt.Add(time.Duration(v+1) * time.Hour)
			if ts.After(now) {
				ts = now
			}
			threadVotes = append(threadVotes, models.ThreadVote{
				ThreadID:  th.ID,
				UserID:    voter.ID,
				CreatedAt: ts,
				UpdatedAt: ts,
			})
		}
	}
	for start := 0; start < len(threadVotes); start += 200 {
		end := min(start+200, len(threadVotes))
		if err := model.InsertMany(ctx, threadVotes[start:end]); err != nil {
			return fmt.Errorf("seed thread votes chunk %d: %w", start, err)
		}
	}

	// 7. Seed reply votes.
	replyVotes := make([]models.ReplyVote, 0, 1200)
	for _, rep := range allReplies {
		voteCount := rng.IntN(6)
		startOffset := rng.IntN(len(users))
		for v := 0; v < voteCount; v++ {
			voter := users[(startOffset+v*17)%len(users)]
			ts := rep.CreatedAt.Add(time.Duration(v+1) * time.Minute)
			if ts.After(now) {
				ts = now
			}
			replyVotes = append(replyVotes, models.ReplyVote{
				ReplyID:   rep.ID,
				UserID:    voter.ID,
				CreatedAt: ts,
				UpdatedAt: ts,
			})
		}
	}
	for start := 0; start < len(replyVotes); start += 200 {
		end := min(start+200, len(replyVotes))
		if err := model.InsertMany(ctx, replyVotes[start:end]); err != nil {
			return fmt.Errorf("seed reply votes chunk %d: %w", start, err)
		}
	}

	// 8. Seed sample notifications for Admin and Test User so the Inbox badge lights up on login.
	readTime := now.Add(-2 * time.Hour)
	notifications := []models.Notification{
		{
			UserID:    member.ID,
			ActorID:   admin.ID,
			ThreadID:  threads[1].ID,
			ReplyID:   &allReplies[0].ID,
			Kind:      models.NotificationKindReplyPosted,
			Message:   fmt.Sprintf("%s replied to \"%s\"", admin.Name, threads[1].Title),
			CreatedAt: now.Add(-5 * time.Minute),
			UpdatedAt: now.Add(-5 * time.Minute),
		},
		{
			UserID:    admin.ID,
			ActorID:   member.ID,
			ThreadID:  threads[1].ID,
			ReplyID:   &allReplies[0].ID,
			Kind:      models.NotificationKindSolutionMarked,
			Message:   fmt.Sprintf("%s marked your reply as the solution on \"%s\"", member.Name, threads[1].Title),
			CreatedAt: now.Add(-4 * time.Minute),
			UpdatedAt: now.Add(-4 * time.Minute),
		},
		{
			UserID:    admin.ID,
			ActorID:   users[10].ID,
			ThreadID:  threads[0].ID,
			Kind:      models.NotificationKindReplyPosted,
			Message:   fmt.Sprintf("%s replied to \"%s\"", users[10].Name, threads[0].Title),
			CreatedAt: now.Add(-20 * time.Minute),
			UpdatedAt: now.Add(-20 * time.Minute),
		},
		{
			UserID:    admin.ID,
			ActorID:   users[25].ID,
			ThreadID:  threads[0].ID,
			Kind:      models.NotificationKindReplyPosted,
			Message:   fmt.Sprintf("%s replied to \"%s\"", users[25].Name, threads[0].Title),
			ReadAt:    &readTime,
			CreatedAt: now.Add(-3 * time.Hour),
			UpdatedAt: readTime,
		},
	}

	if err := model.InsertMany(ctx, notifications); err != nil {
		return fmt.Errorf("seed notifications: %w", err)
	}

	return nil
}
