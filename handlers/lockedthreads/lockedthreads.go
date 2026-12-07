package lockedthreads

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	return setLocked(r, true, "Thread locked.")
}

func Destroy(r *web.Request) *web.Response {
	return setLocked(r, false, "Thread unlocked.")
}

func setLocked(r *web.Request, locked bool, message string) *web.Response {
	thread, err := model.FromRoute[models.Thread](r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.LockThread(&thread)); err != nil {
		return web.Fail(err)
	}

	thread.IsLocked = locked
	if err := model.Save(r, &thread); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", message)

	return web.RedirectRoute("threads.show", "thread", thread.ID)
}
