package users

import (
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	profile, err := model.Query[models.User]().
		WithCount("threads", "replies").
		FromRoute(r, "user")
	if err != nil {
		return web.Fail(err)
	}

	threads, err := model.Query[models.Thread]().
		WhereEq("user_id", profile.ID).
		With("category").
		WithCount("replies", "votes").
		OrderByDesc("created_at").
		OrderByDesc("id").
		Paginate(r, r.Page(10))
	if err != nil {
		return web.Fail(err)
	}

	recentReplies, err := model.Query[models.Reply]().
		WhereEq("user_id", profile.ID).
		With("thread").
		WithCount("votes").
		OrderByDesc("created_at").
		OrderByDesc("id").
		Limit(10).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	userThreadsSub := db.Table("threads").Select("id").WhereEq("user_id", profile.ID)
	threadVotesReceived, err := db.Table("thread_votes").
		WhereIn("thread_id", userThreadsSub).
		Count(r)
	if err != nil {
		return web.Fail(err)
	}

	userRepliesSub := db.Table("replies").Select("id").WhereEq("user_id", profile.ID)
	replyVotesReceived, err := db.Table("reply_votes").
		WhereIn("reply_id", userRepliesSub).
		Count(r)
	if err != nil {
		return web.Fail(err)
	}

	solutionsCount, err := db.Table("threads").
		WhereIn("solution_reply_id", userRepliesSub).
		Count(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Users/Show", inertia.Props{
		"profile":       profile,
		"threads":       threads.WithQueryString(),
		"recentReplies": recentReplies,
		"stats": map[string]int{
			"threads":        derefCount(profile.ThreadsCount),
			"replies":        derefCount(profile.RepliesCount),
			"votes_received": threadVotesReceived + replyVotesReceived,
			"solutions":      solutionsCount,
		},
	})
}

func derefCount(n *int) int {
	if n == nil {
		return 0
	}
	return *n
}
