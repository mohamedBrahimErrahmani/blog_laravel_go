package feature_test

import (
	"fmt"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/tests"
)

func TestUsersCanVoteAndUnvoteReplies(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	thread := client.Create(factories.Thread)
	reply := client.Create(factories.Reply.For("thread", thread))

	client.Post(fmt.Sprintf("/replies/%d/vote", reply.ID), nil).
		AssertRedirect("/login")

	client.ActingAs(&user).
		Post(fmt.Sprintf("/replies/%d/vote", reply.ID), nil).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	// Duplicate vote stays idempotent.
	client.ActingAs(&user).
		Post(fmt.Sprintf("/replies/%d/vote", reply.ID), nil).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	client.AssertDatabaseCount("reply_votes", 1)
	client.AssertDatabaseHas("reply_votes", db.Values{
		"reply_id": reply.ID,
		"user_id":  user.ID,
	})

	client.ActingAs(&user).
		Get(fmt.Sprintf("/threads/%d", thread.ID)).
		AssertOK().
		AssertInertia("Threads/Show").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Count("votedReplyIDs", 1).
				Scope("replies", func(p *webtest.JSON) {
					p.First("data", func(item *webtest.JSON) {
						item.Equals("votes_count", 1).Etc()
					}).Etc()
				}).Etc()
		})

	client.ActingAs(&user).
		Delete(fmt.Sprintf("/replies/%d/vote", reply.ID)).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	client.AssertDatabaseCount("reply_votes", 0)
}
