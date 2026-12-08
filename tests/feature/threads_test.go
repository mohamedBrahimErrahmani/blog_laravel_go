package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestForumIndexRendersAndFiltersThreads(t *testing.T) {
	client := tests.New(t)
	catGo := client.Create(factories.Category, func(c *models.Category) {
		c.Name = "Go"
		c.Slug = "go"
	})
	catReact := client.Create(factories.Category, func(c *models.Category) {
		c.Name = "React"
		c.Slug = "react"
	})
	goThread := client.Create(factories.Thread.For("category", catGo), func(th *models.Thread) {
		th.Title = "Goroutines and channels"
	})
	client.Create(factories.Thread.For("category", catReact), func(th *models.Thread) {
		th.Title = "Inertia v3 forms"
	})
	client.Create(factories.Reply.For("thread", goThread))

	client.Get("/").
		AssertOK().
		AssertInertia("Threads/Index").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("threads", func(p *webtest.JSON) {
				p.Count("data", 2).Etc()
			}).Count("categories", 2).Etc()
		})

	client.Get("/?category=go").
		AssertOK().
		AssertInertia("Threads/Index").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("threads", func(p *webtest.JSON) {
				p.Count("data", 1).
					First("data", func(item *webtest.JSON) {
						item.Equals("title", "Goroutines and channels").Etc()
					}).Etc()
			}).Etc()
		})

	client.Get("/?sort=unanswered").
		AssertOK().
		AssertInertia("Threads/Index").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("threads", func(p *webtest.JSON) {
				p.Count("data", 1).
					First("data", func(item *webtest.JSON) {
						item.Equals("title", "Inertia v3 forms").Etc()
					}).Etc()
			}).Etc()
		})

	// Mark goThread as solved and vote on it to verify solved + top sorts.
	voter := client.Create(factories.User)
	vote := models.ThreadVote{ThreadID: goThread.ID, UserID: voter.ID}
	if err := model.Create(client.Context(), &vote); err != nil {
		t.Fatal(err)
	}
	reply, err := model.Query[models.Reply]().WhereEq("thread_id", goThread.ID).First(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	goThread.SolutionReplyID = &reply.ID
	if err := model.Save(client.Context(), &goThread); err != nil {
		t.Fatal(err)
	}

	client.Get("/?sort=solved").
		AssertOK().
		AssertInertia("Threads/Index").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("threads", func(p *webtest.JSON) {
				p.Count("data", 1).
					First("data", func(item *webtest.JSON) {
						item.Equals("title", "Goroutines and channels").Etc()
					}).Etc()
			}).Etc()
		})

	client.Get("/?sort=top").
		AssertOK().
		AssertInertia("Threads/Index").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("threads", func(p *webtest.JSON) {
				p.Count("data", 2).
					First("data", func(item *webtest.JSON) {
						item.Equals("title", "Goroutines and channels").Etc()
					}).Etc()
			}).Etc()
		})
}

func TestGuestsCannotCreateThreads(t *testing.T) {
	client := tests.New(t)

	client.Get("/threads/create").AssertRedirect("/login")
	client.Post("/threads", url.Values{
		"title": {"Guest thread"},
		"body":  {"Should be rejected"},
	}).AssertRedirect("/login")
}

func TestAuthenticatedUsersCanCreateUpdateAndDeleteThreads(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	category := client.Create(factories.Category)

	client.ActingAs(&user).
		Post("/threads", url.Values{
			"title":       {"ab"},
			"body":        {"short"},
			"category_id": {"999999"},
		}).
		AssertInvalid("title", "body", "category_id")

	res := client.ActingAs(&user).
		Post("/threads", url.Values{
			"title":       {"How to structure Go handlers"},
			"body":        {"Let us discuss clean patterns for resource handlers."},
			"category_id": {fmt.Sprint(category.ID)},
		})

	res.AssertOK().AssertInertia("Threads/Show")

	client.AssertDatabaseHas("threads", db.Values{
		"user_id":     user.ID,
		"category_id": category.ID,
		"title":       "How to structure Go handlers",
	})

	thread := client.Create(factories.Thread.For("user", user).For("category", category))

	client.ActingAs(&user).
		Patch(fmt.Sprintf("/threads/%d", thread.ID), url.Values{
			"title":       {"Updated thread title"},
			"body":        {"Updated thread body with enough characters."},
			"category_id": {fmt.Sprint(category.ID)},
		}).
		AssertRedirect(fmt.Sprintf("/threads/%d", thread.ID))

	client.AssertDatabaseHas("threads", db.Values{
		"id":    thread.ID,
		"title": "Updated thread title",
	})

	other := client.Create(factories.User)
	client.ActingAs(&other).
		Patch(fmt.Sprintf("/threads/%d", thread.ID), url.Values{
			"title":       {"Hijacked title"},
			"body":        {"Hijacked body content here."},
			"category_id": {fmt.Sprint(category.ID)},
		}).
		AssertForbidden()

	client.ActingAs(&other).
		Delete(fmt.Sprintf("/threads/%d", thread.ID)).
		AssertForbidden()

	client.ActingAs(&user).
		Delete(fmt.Sprintf("/threads/%d", thread.ID)).
		AssertRedirect("/")

	client.AssertModelMissing(&thread)
}
