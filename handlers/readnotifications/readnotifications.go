package readnotifications

import (
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	now := date.Now(r)

	_, err := model.Query[models.Notification]().
		WhereEq("user_id", user.ID).
		WhereNull("read_at").
		Update(r, db.Values{"read_at": now})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "All notifications marked as read.")

	return web.RedirectRoute("notifications.index")
}
