package replies

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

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
	reply := models.Reply{
		ThreadID: thread.ID,
		UserID:   user.ID,
		Body:     form.Body,
	}
	if err := model.Create(r, &reply); err != nil {
		return web.Fail(err)
	}

	thread.LastRepliedAt = date.Now(r)
	if err := model.Save(r, &thread); err != nil {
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
	if err := model.Delete(r, &reply); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Reply deleted.")

	return web.RedirectRoute("threads.show", "thread", threadID)
}
