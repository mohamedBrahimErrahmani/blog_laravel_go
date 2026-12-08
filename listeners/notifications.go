package listeners

import (
	"context"
	"fmt"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/events"
	"app/models"
)

type NotifyThreadAuthorOfReply struct {
	ThreadID int64
	ReplyID  int64
	AuthorID int64
}

func QueueNotifyThreadAuthorOfReply(e events.ReplyPosted) NotifyThreadAuthorOfReply {
	return NotifyThreadAuthorOfReply{
		ThreadID: e.ThreadID,
		ReplyID:  e.ReplyID,
		AuthorID: e.AuthorID,
	}
}

func (j NotifyThreadAuthorOfReply) Handle(ctx context.Context) error {
	thread, err := model.Find[models.Thread](ctx, j.ThreadID)
	if db.IsNotFound(err) {
		return nil
	}
	if err != nil {
		return err
	}
	if thread.UserID == j.AuthorID {
		return nil
	}

	actor, err := model.Find[models.User](ctx, j.AuthorID)
	if db.IsNotFound(err) {
		return nil
	}
	if err != nil {
		return err
	}

	replyID := j.ReplyID
	notification := models.Notification{
		UserID:   thread.UserID,
		ActorID:  actor.ID,
		ThreadID: thread.ID,
		ReplyID:  &replyID,
		Kind:     models.NotificationKindReplyPosted,
		Message:  fmt.Sprintf("%s replied to \"%s\"", actor.Name, thread.Title),
	}

	return model.Create(ctx, &notification)
}

type NotifyReplyAuthorOfSolution struct {
	ThreadID int64
	ReplyID  int64
	ActorID  int64
}

func QueueNotifyReplyAuthorOfSolution(e events.SolutionMarked) NotifyReplyAuthorOfSolution {
	return NotifyReplyAuthorOfSolution{
		ThreadID: e.ThreadID,
		ReplyID:  e.ReplyID,
		ActorID:  e.ActorID,
	}
}

func (j NotifyReplyAuthorOfSolution) Handle(ctx context.Context) error {
	thread, err := model.Find[models.Thread](ctx, j.ThreadID)
	if db.IsNotFound(err) {
		return nil
	}
	if err != nil {
		return err
	}

	reply, err := model.Find[models.Reply](ctx, j.ReplyID)
	if db.IsNotFound(err) {
		return nil
	}
	if err != nil {
		return err
	}
	if reply.UserID == j.ActorID {
		return nil
	}

	actor, err := model.Find[models.User](ctx, j.ActorID)
	if db.IsNotFound(err) {
		return nil
	}
	if err != nil {
		return err
	}

	replyID := reply.ID
	notification := models.Notification{
		UserID:   reply.UserID,
		ActorID:  actor.ID,
		ThreadID: thread.ID,
		ReplyID:  &replyID,
		Kind:     models.NotificationKindSolutionMarked,
		Message:  fmt.Sprintf("%s marked your reply as the solution on \"%s\"", actor.Name, thread.Title),
	}

	return model.Create(ctx, &notification)
}
