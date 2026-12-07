package threadvotes

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	thread, err := model.FromRoute[models.Thread](r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	exists, err := model.Query[models.ThreadVote]().
		WhereEq("thread_id", thread.ID).
		WhereEq("user_id", user.ID).
		Exists(r)
	if err != nil {
		return web.Fail(err)
	}

	if !exists {
		vote := models.ThreadVote{
			ThreadID: thread.ID,
			UserID:   user.ID,
		}
		if err := model.Create(r, &vote); err != nil {
			return web.Fail(err)
		}
	}

	return web.RedirectRoute("threads.show", "thread", thread.ID)
}

func Destroy(r *web.Request) *web.Response {
	thread, err := model.FromRoute[models.Thread](r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	_, err = model.Query[models.ThreadVote]().
		WhereEq("thread_id", thread.ID).
		WhereEq("user_id", user.ID).
		Delete(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("threads.show", "thread", thread.ID)
}
