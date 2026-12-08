package threads

import (
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type ThreadFilters struct {
	Category string `json:"category"`
	Q        string `json:"q"`
	Sort     string `json:"sort"`
}

type ThreadInput struct {
	Title      string `json:"title"`
	Body       string `json:"body"`
	CategoryID int64  `json:"category_id"`
}

func (f *ThreadInput) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Min(3), rule.Max(200)),
		rule.Field(&f.Body, rule.Required, rule.Min(10), rule.Max(20000)),
		rule.Field(&f.CategoryID, rule.Required, model.Exists[models.Category]()),
	)
}

func Index(r *web.Request) *web.Response {
	filters, err := r.Query[ThreadFilters]()
	if err != nil {
		return web.Fail(err)
	}

	query := model.Query[models.Thread]().
		With("user", "category").
		WithCount("replies", "votes")

	if filters.Category != "" {
		query = query.WhereHas("category", func(q *model.Builder[models.Category]) *model.Builder[models.Category] {
			return q.WhereEq("slug", filters.Category)
		})
	}

	if search := strings.TrimSpace(filters.Q); search != "" {
		pattern := "%" + search + "%"
		query = query.WhereGroup(func(q *model.Builder[models.Thread]) *model.Builder[models.Thread] {
			return q.WhereLike("title", pattern, false).OrWhereLike("body", pattern, false)
		})
	}

	switch filters.Sort {
	case "newest":
		query = query.OrderByDesc("is_pinned").OrderByDesc("created_at").OrderByDesc("id")
	case "top":
		voteCount := db.Table("thread_votes").
			SelectRaw("count(*)").
			WhereColumn("thread_votes.thread_id", "=", "threads.id")
		query = query.OrderByDesc("is_pinned").OrderBySubDesc(voteCount).OrderByDesc("last_replied_at").OrderByDesc("id")
	case "solved":
		query = query.WhereNotNull("solution_reply_id").OrderByDesc("is_pinned").OrderByDesc("last_replied_at").OrderByDesc("id")
	case "unanswered":
		query = query.DoesntHave("replies").OrderByDesc("is_pinned").OrderByDesc("created_at").OrderByDesc("id")
	default:
		filters.Sort = "latest"
		query = query.OrderByDesc("is_pinned").OrderByDesc("last_replied_at").OrderByDesc("id")
	}

	threads, err := query.Paginate(r, r.Page(15))
	if err != nil {
		return web.Fail(err)
	}

	categories, err := model.Query[models.Category]().
		WithCount("threads").
		OrderBy("name").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Threads/Index", inertia.Props{
		"threads":    threads.WithQueryString(),
		"categories": categories,
		"filters":    filters,
	})
}

func Create(r *web.Request) *web.Response {
	categories, err := model.Query[models.Category]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Threads/Create", inertia.Props{
		"categories": categories,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[ThreadInput]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	thread := models.Thread{
		UserID:        user.ID,
		CategoryID:    form.CategoryID,
		Title:         form.Title,
		Body:          form.Body,
		LastRepliedAt: date.Now(r),
	}
	if err := model.Create(r, &thread); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Thread published!")

	return web.RedirectRoute("threads.show", "thread", thread.ID)
}

func Show(r *web.Request) *web.Response {
	thread, err := model.Query[models.Thread]().
		With("user", "category").
		WithCount("replies", "votes").
		FromRoute(r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	replies, err := model.Related[models.Reply](&thread, "replies").
		With("user").
		WithCount("votes").
		OrderBy("created_at").
		OrderBy("id").
		Paginate(r, r.Page(20))
	if err != nil {
		return web.Fail(err)
	}

	hasVoted := false
	votedReplyIDs := []int64{}
	user := models.CurrentUser(r)
	if user != nil {
		hasVoted, err = model.Query[models.ThreadVote]().
			WhereEq("thread_id", thread.ID).
			WhereEq("user_id", user.ID).
			Exists(r)
		if err != nil {
			return web.Fail(err)
		}

		replyItems := replies.Items()
		if len(replyItems) > 0 {
			replyIDs := make([]int64, len(replyItems))
			for i, rep := range replyItems {
				replyIDs[i] = rep.ID
			}
			votedReplyIDs, err = model.Query[models.ReplyVote]().
				WhereEq("user_id", user.ID).
				WhereIn("reply_id", replyIDs).
				Pluck[int64](r, "reply_id")
			if err != nil {
				return web.Fail(err)
			}
			if votedReplyIDs == nil {
				votedReplyIDs = []int64{}
			}
		}
	}

	return inertia.Render("Threads/Show", inertia.Props{
		"thread":        thread,
		"replies":       replies.WithQueryString(),
		"hasVoted":      hasVoted,
		"votedReplyIDs": votedReplyIDs,
		"can": map[string]bool{
			"update":       can(r, user, models.UpdateThread(&thread)),
			"delete":       can(r, user, models.DeleteThread(&thread)),
			"lock":         can(r, user, models.LockThread(&thread)),
			"pin":          can(r, user, models.PinThread()),
			"markSolution": can(r, user, models.MarkThreadSolution(&thread)),
		},
	})
}

func can(r *web.Request, user *models.User, ability auth.Ability[models.User]) bool {
	if user == nil {
		return false
	}

	ok, err := auth.Allows(r, user, ability)
	return err == nil && ok
}

func Edit(r *web.Request) *web.Response {
	thread, err := model.FromRoute[models.Thread](r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateThread(&thread)); err != nil {
		return web.Fail(err)
	}

	categories, err := model.Query[models.Category]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Threads/Edit", inertia.Props{
		"thread":     thread,
		"categories": categories,
	})
}

func Update(r *web.Request) *web.Response {
	thread, err := model.FromRoute[models.Thread](r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateThread(&thread)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ThreadInput]()
	if err != nil {
		return web.Fail(err)
	}

	thread.Title = form.Title
	thread.Body = form.Body
	thread.CategoryID = form.CategoryID

	if err := model.Save(r, &thread); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Thread updated.")

	return web.RedirectRoute("threads.show", "thread", thread.ID)
}

func Destroy(r *web.Request) *web.Response {
	thread, err := model.FromRoute[models.Thread](r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.DeleteThread(&thread)); err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &thread); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Thread deleted.")

	return web.Redirect("/")
}
