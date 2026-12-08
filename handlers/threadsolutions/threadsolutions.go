package threadsolutions

import (
	"context"
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/event"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/events"
	"app/models"
)

type SolutionInput struct {
	ReplyID int64 `json:"reply_id"`
}

func (f *SolutionInput) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.ReplyID, rule.Required),
	)
}

func Store(r *web.Request) *web.Response {
	thread, err := model.FromRoute[models.Thread](r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.MarkThreadSolution(&thread)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[SolutionInput]()
	if err != nil {
		return web.Fail(err)
	}

	reply, err := model.Find[models.Reply](r, form.ReplyID)
	if err != nil {
		return web.Fail(err)
	}
	if reply.ThreadID != thread.ID {
		return web.Abort(http.StatusNotFound)
	}

	actor := models.CurrentUser(r)
	err = db.Transaction(r, func(ctx context.Context) error {
		thread.SolutionReplyID = &reply.ID
		if err := model.Save(ctx, &thread); err != nil {
			return err
		}

		return event.Dispatch(ctx, events.SolutionMarked{
			ThreadID: thread.ID,
			ReplyID:  reply.ID,
			ActorID:  actor.ID,
		})
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Marked as accepted solution!")

	return web.RedirectRoute("threads.show", "thread", thread.ID)
}

func Destroy(r *web.Request) *web.Response {
	thread, err := model.FromRoute[models.Thread](r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.MarkThreadSolution(&thread)); err != nil {
		return web.Fail(err)
	}

	thread.SolutionReplyID = nil
	if err := model.Save(r, &thread); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Solution cleared.")

	return web.RedirectRoute("threads.show", "thread", thread.ID)
}
