package pinnedthreads

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	return setPinned(r, true, "Thread pinned.")
}

func Destroy(r *web.Request) *web.Response {
	return setPinned(r, false, "Thread unpinned.")
}

func setPinned(r *web.Request, pinned bool, message string) *web.Response {
	thread, err := model.FromRoute[models.Thread](r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.PinThread()); err != nil {
		return web.Fail(err)
	}

	thread.IsPinned = pinned
	if err := model.Save(r, &thread); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", message)

	return web.RedirectRoute("threads.show", "thread", thread.ID)
}
