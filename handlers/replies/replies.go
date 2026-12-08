package replies

import (
	"context"
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/date"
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

type ReplyInput struct {
	Body string `json:"body"`
}

func (f *ReplyInput) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Body, rule.Required, rule.Min(2), rule.Max(10000)),
	)
}

func Store(r *web.Request) *web.Response {
	thread, err := model.FromRoute[models.Thread](r, "thread")
	if err != nil {
		return web.Fail(err)
	}

	if thread.IsLocked {
		return web.Abort(http.StatusForbidden)
	}

	form, err := r.Validate[ReplyInput]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	err = db.Transaction(r, func(ctx context.Context) error {
		reply := models.Reply{
			ThreadID: thread.ID,
			UserID:   user.ID,
			Body:     form.Body,
		}
		if err := model.Create(ctx, &reply); err != nil {
			return err
		}

		thread.LastRepliedAt = date.Now(ctx)
		if err := model.Save(ctx, &thread); err != nil {
			return err
		}

		return event.Dispatch(ctx, events.ReplyPosted{
			ThreadID: thread.ID,
			ReplyID:  reply.ID,
			AuthorID: user.ID,
		})
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Reply posted!")

	return web.RedirectRoute("threads.show", "thread", thread.ID)
}

func Update(r *web.Request) *web.Response {
	reply, err := model.FromRoute[models.Reply](r, "reply")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateReply(&reply)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ReplyInput]()
	if err != nil {
		return web.Fail(err)
	}

	reply.Body = form.Body
	if err := model.Save(r, &reply); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Reply updated.")

	return web.RedirectRoute("threads.show", "thread", reply.ThreadID)
}

func Destroy(r *web.Request) *web.Response {
	reply, err := model.FromRoute[models.Reply](r, "reply")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.DeleteReply(&reply)); err != nil {
		return web.Fail(err)
	}

	threadID := reply.ThreadID
	replyID := reply.ID

	err = db.Transaction(r, func(ctx context.Context) error {
		if err := model.Delete(ctx, &reply); err != nil {
			return err
		}

		thread, err := model.Find[models.Thread](ctx, threadID)
		if db.IsNotFound(err) {
			return nil
		}
		if err != nil {
			return err
		}

		if thread.SolutionReplyID != nil && *thread.SolutionReplyID == replyID {
			thread.SolutionReplyID = nil
		}

		latest, err := model.Query[models.Reply]().
			WhereEq("thread_id", thread.ID).
			OrderByDesc("created_at").
			OrderByDesc("id").
			First(ctx)
		if err != nil {
			if !db.IsNotFound(err) {
				return err
			}
			thread.LastRepliedAt = thread.CreatedAt
		} else {
			thread.LastRepliedAt = latest.CreatedAt
		}

		return model.Save(ctx, &thread)
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Reply deleted.")

	return web.RedirectRoute("threads.show", "thread", threadID)
}
