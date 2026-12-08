package notifications

import (
	"net/http"

	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	items, err := model.Query[models.Notification]().
		WhereEq("user_id", user.ID).
		With("actor", "thread").
		OrderByDesc("created_at").
		OrderByDesc("id").
		Paginate(r, r.Page(20))
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Notifications/Index", inertia.Props{
		"notifications": items.WithQueryString(),
	})
}

func Update(r *web.Request) *web.Response {
	item, err := model.FromRoute[models.Notification](r, "notification")
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	if item.UserID != user.ID {
		return web.Abort(http.StatusNotFound)
	}

	if item.ReadAt == nil {
		now := date.Now(r)
		item.ReadAt = &now
		if err := model.Save(r, &item); err != nil {
			return web.Fail(err)
		}
	}

	return web.RedirectRoute("threads.show", "thread", item.ThreadID)
}
