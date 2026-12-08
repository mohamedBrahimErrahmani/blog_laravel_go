package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/queuetest"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/events"
	"app/listeners"
	"app/models"
	"app/tests"
)

func TestReplyingQueuesNotificationAndSkipsSelfNotification(t *testing.T) {
	client := tests.New(t)
	author := client.Create(factories.User)
	replier := client.Create(factories.User)
	thread := client.Create(factories.Thread.For("user", author))
	queued := queuetest.New(client)

	client.ActingAs(&replier).
		Post(fmt.Sprintf("/threads/%d/replies", thread.ID), url.Values{
			"body": {"Here is a helpful reply."},
		}).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	queued.AssertPushed(func(job queuetest.Job[listeners.NotifyThreadAuthorOfReply]) bool {
		return job.Job.ThreadID == thread.ID && job.Job.AuthorID == replier.ID
	})

	reply, err := model.Query[models.Reply]().WhereEq("thread_id", thread.ID).First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	// Execute listener job for another user's reply -> creates notification.
	client.Attempt(listeners.QueueNotifyThreadAuthorOfReply(events.ReplyPosted{
		ThreadID: thread.ID,
		ReplyID:  reply.ID,
		AuthorID: replier.ID,
	})).AssertSucceeded()

	client.AssertDatabaseHas("notifications", db.Values{
		"user_id":   author.ID,
		"actor_id":  replier.ID,
		"thread_id": thread.ID,
		"kind":      models.NotificationKindReplyPosted,
	})

	// Self-reply does not create a notification.
	client.Attempt(listeners.QueueNotifyThreadAuthorOfReply(events.ReplyPosted{
		ThreadID: thread.ID,
		ReplyID:  reply.ID,
		AuthorID: author.ID,
	})).AssertSucceeded()

	client.AssertDatabaseCount("notifications", 1)
}

func TestMarkingSolutionQueuesAndCreatesNotification(t *testing.T) {
	client := tests.New(t)
	author := client.Create(factories.User)
	helper := client.Create(factories.User)
	thread := client.Create(factories.Thread.For("user", author))
	reply := client.Create(factories.Reply.For("thread", thread).For("user", helper))

	client.ActingAs(&author).
		Post(fmt.Sprintf("/threads/%d/solution", thread.ID), url.Values{
			"reply_id": {fmt.Sprint(reply.ID)},
		}).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	// With default sync queue in tests, queued listener runs immediately after commit.
	client.AssertDatabaseHas("notifications", db.Values{
		"user_id":   helper.ID,
		"actor_id":  author.ID,
		"thread_id": thread.ID,
		"reply_id":  reply.ID,
		"kind":      models.NotificationKindSolutionMarked,
	})
}

func TestUsersCanViewAndMarkNotificationsAsRead(t *testing.T) {
	client := tests.New(t)
	owner := client.Create(factories.User)
	other := client.Create(factories.User)
	thread := client.Create(factories.Thread.For("user", owner))

	n1 := client.Create(factories.Notification.For("user", owner).For("actor", other).For("thread", thread))
	n2 := client.Create(factories.Notification.For("user", owner).For("actor", other).For("thread", thread))

	client.Get("/notifications").AssertRedirect("/login")

	client.ActingAs(&owner).
		Get("/notifications").
		AssertOK().
		AssertInertia("Notifications/Index").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Equals("unreadNotificationsCount", 2).
				Scope("notifications", func(p *webtest.JSON) {
					p.Count("data", 2).Etc()
				}).Etc()
		})

	// Cross-user access returns 404.
	client.ActingAs(&other).
		Patch(fmt.Sprintf("/notifications/%d", n1.ID), nil).
		AssertNotFound()

	// Mark single notification read redirects to the thread.
	client.ActingAs(&owner).
		Patch(fmt.Sprintf("/notifications/%d", n1.ID), nil).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	updated, err := model.Find[models.Notification](client.Context(), n1.ID)
	if err != nil {
		t.Fatal(err)
	}
	if updated.ReadAt == nil {
		t.Fatal("expected notification n1 to be marked read")
	}

	// Mark remaining notifications read in bulk.
	client.ActingAs(&owner).
		Post("/notifications/read-all", nil).
		AssertRedirect("/notifications")

	updated2, err := model.Find[models.Notification](client.Context(), n2.ID)
	if err != nil {
		t.Fatal(err)
	}
	if updated2.ReadAt == nil {
		t.Fatal("expected notification n2 to be marked read")
	}
}
