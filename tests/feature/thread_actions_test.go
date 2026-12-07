package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/tests"
)

func TestAuthorCanLockAndMarkSolutionAndAdminCanPin(t *testing.T) {
	client := tests.New(t)
	author := client.Create(factories.User)
	other := client.Create(factories.User)
	admin := client.Create(factories.User.State(factories.Admin))
	thread := client.Create(factories.Thread.For("user", author))
	reply := client.Create(factories.Reply.For("thread", thread).For("user", other))

	// Lock / unlock
	client.ActingAs(&other).
		Post(fmt.Sprintf("/threads/%d/lock", thread.ID), nil).
		AssertForbidden()

	client.ActingAs(&author).
		Post(fmt.Sprintf("/threads/%d/lock", thread.ID), nil).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))
	client.AssertDatabaseHas("threads", db.Values{"id": thread.ID, "is_locked": true})

	client.ActingAs(&author).
		Delete(fmt.Sprintf("/threads/%d/lock", thread.ID)).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))
	client.AssertDatabaseHas("threads", db.Values{"id": thread.ID, "is_locked": false})

	// Pin / unpin (admin only)
	client.ActingAs(&author).
		Post(fmt.Sprintf("/threads/%d/pin", thread.ID), nil).
		AssertForbidden()

	client.ActingAs(&admin).
		Post(fmt.Sprintf("/threads/%d/pin", thread.ID), nil).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))
	client.AssertDatabaseHas("threads", db.Values{"id": thread.ID, "is_pinned": true})

	// Mark / clear solution
	client.ActingAs(&other).
		Post(fmt.Sprintf("/threads/%d/solution", thread.ID), url.Values{
			"reply_id": {fmt.Sprint(reply.ID)},
		}).
		AssertForbidden()

	client.ActingAs(&author).
		Post(fmt.Sprintf("/threads/%d/solution", thread.ID), url.Values{
			"reply_id": {fmt.Sprint(reply.ID)},
		}).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))
	client.AssertDatabaseHas("threads", db.Values{"id": thread.ID, "solution_reply_id": reply.ID})

	client.ActingAs(&author).
		Delete(fmt.Sprintf("/threads/%d/solution", thread.ID)).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))
	client.AssertDatabaseHas("threads", db.Values{"id": thread.ID, "solution_reply_id": nil})
}

func TestUsersCanUpvoteAndRemoveUpvoteOnThread(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	thread := client.Create(factories.Thread)

	client.ActingAs(&user).
		Post(fmt.Sprintf("/threads/%d/vote", thread.ID), nil).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	// Duplicate vote should be idempotent
	client.ActingAs(&user).
		Post(fmt.Sprintf("/threads/%d/vote", thread.ID), nil).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	client.AssertDatabaseCount("thread_votes", 1)

	client.ActingAs(&user).
		Delete(fmt.Sprintf("/threads/%d/vote", thread.ID)).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	client.AssertDatabaseCount("thread_votes", 0)
}
