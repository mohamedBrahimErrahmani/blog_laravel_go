package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestAuthenticatedUsersCanReplyUpdateAndDeleteReplies(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	other := client.Create(factories.User)
	thread := client.Create(factories.Thread)

	client.Post(fmt.Sprintf("/threads/%d/replies", thread.ID), url.Values{
		"body": {"Guest reply"},
	}).AssertRedirect("/login")

	client.ActingAs(&user).
		Post(fmt.Sprintf("/threads/%d/replies", thread.ID), url.Values{
			"body": {""},
		}).
		AssertInvalid("body")

	client.ActingAs(&user).
		Post(fmt.Sprintf("/threads/%d/replies", thread.ID), url.Values{
			"body": {"Great question, here is my answer."},
		}).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	client.AssertDatabaseHas("replies", db.Values{
		"thread_id": thread.ID,
		"user_id":   user.ID,
		"body":      "Great question, here is my answer.",
	})

	reply := client.Create(factories.Reply.For("thread", thread).For("user", user))

	client.ActingAs(&other).
		Patch(fmt.Sprintf("/replies/%d", reply.ID), url.Values{
			"body": {"Tampered reply"},
		}).
		AssertForbidden()

	client.ActingAs(&user).
		Patch(fmt.Sprintf("/replies/%d", reply.ID), url.Values{
			"body": {"Edited reply body"},
		}).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	client.AssertDatabaseHas("replies", db.Values{
		"id":   reply.ID,
		"body": "Edited reply body",
	})

	client.ActingAs(&other).
		Delete(fmt.Sprintf("/replies/%d", reply.ID)).
		AssertForbidden()

	client.ActingAs(&user).
		Delete(fmt.Sprintf("/replies/%d", reply.ID)).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	client.AssertModelMissing(&reply)
}

func TestUsersCannotReplyToLockedThread(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	thread := client.Create(factories.Thread, func(th *models.Thread) {
		th.IsLocked = true
	})

	client.ActingAs(&user).
		Post(fmt.Sprintf("/threads/%d/replies", thread.ID), url.Values{
			"body": {"Should be blocked"},
		}).
		AssertForbidden()
}
