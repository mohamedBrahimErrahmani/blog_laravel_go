package feature_test

import (
	"fmt"
	"testing"

	"go.laravel.com/model"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestUserProfileDisplaysStatsThreadsAndReplies(t *testing.T) {
	client := tests.New(t)
	author := client.Create(factories.User, func(u *models.User) {
		u.Name = "Ada Lovelace"
	})
	voter := client.Create(factories.User)

	ownThread := client.Create(factories.Thread.For("user", author))
	otherThread := client.Create(factories.Thread)
	solvedReply := client.Create(factories.Reply.For("thread", otherThread).For("user", author))

	otherThread.SolutionReplyID = &solvedReply.ID
	if err := model.Save(client.Context(), &otherThread); err != nil {
		t.Fatal(err)
	}

	tv := models.ThreadVote{ThreadID: ownThread.ID, UserID: voter.ID}
	if err := model.Create(client.Context(), &tv); err != nil {
		t.Fatal(err)
	}
	rv := models.ReplyVote{ReplyID: solvedReply.ID, UserID: voter.ID}
	if err := model.Create(client.Context(), &rv); err != nil {
		t.Fatal(err)
	}

	client.Get(fmt.Sprintf("/users/%d", author.ID)).
		AssertOK().
		AssertInertia("Users/Show").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("profile", func(p *webtest.JSON) {
				p.Equals("name", "Ada Lovelace").Etc()
			}).Scope("stats", func(s *webtest.JSON) {
				s.Equals("threads", 1).
					Equals("replies", 1).
					Equals("votes_received", 2).
					Equals("solutions", 1)
			}).Count("recentReplies", 1).Etc()
		})

	client.Get("/users/999999").AssertNotFound()
}
