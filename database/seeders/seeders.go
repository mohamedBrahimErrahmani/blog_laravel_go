package seeders

import (
	"context"
	"time"

	laravel "go.laravel.com"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database, WithoutEvents: true},
}

func database(ctx context.Context) error {
	admin, err := factories.User.State(factories.Admin).Create(ctx, func(user *models.User) {
		user.Name = "Admin User"
		user.Email = "admin@example.com"
	})
	if err != nil {
		return err
	}

	member, err := factories.User.Create(ctx, func(user *models.User) {
		user.Name = "Test User"
		user.Email = "test@example.com"
	})
	if err != nil {
		return err
	}

	categories := []models.Category{
		{Name: "General", Slug: "general", Description: new("Community news, introductions, and open discussion."), Color: "indigo"},
		{Name: "Go & Backend", Slug: "go-backend", Description: new("Laravel for Go handlers, models, queues, and architecture."), Color: "sky"},
		{Name: "Inertia & React", Slug: "inertia-react", Description: new("Frontend patterns with Inertia v3, React, TypeScript, and Tailwind."), Color: "emerald"},
		{Name: "Showcase", Slug: "showcase", Description: new("Share what you are building and get feedback."), Color: "amber"},
		{Name: "Help & Q&A", Slug: "help-qa", Description: new("Ask questions and mark accepted solutions."), Color: "rose"},
	}

	for i := range categories {
		if err := model.Create(ctx, &categories[i]); err != nil {
			return err
		}
	}

	now := time.Now().UTC()
	welcomeThread := models.Thread{
		UserID:        admin.ID,
		CategoryID:    categories[0].ID,
		Title:         "Welcome to the Forum — Read This First",
		Body:          "Welcome! Feel free to browse categories, start a new discussion, upvote helpful threads, and mark accepted solutions in Help & Q&A.",
		IsPinned:      true,
		LastRepliedAt: now,
	}
	if err := model.Create(ctx, &welcomeThread); err != nil {
		return err
	}

	goThread := models.Thread{
		UserID:        member.ID,
		CategoryID:    categories[1].ID,
		Title:         "Best practices for structuring resource handlers in Laravel for Go?",
		Body:          "I am building a medium-sized web app and wondering when to extract sub-resource handlers vs keeping actions in the main resource package.",
		LastRepliedAt: now.Add(-10 * time.Minute),
	}
	if err := model.Create(ctx, &goThread); err != nil {
		return err
	}

	reply := models.Reply{
		ThreadID: goThread.ID,
		UserID:   admin.ID,
		Body:     "Keep standard CRUD actions (Index, Create, Store, Show, Edit, Update, Destroy) in the resource package, and extract focused sub-resource packages like lockedthreads or threadvotes for state transitions.",
	}
	if err := model.Create(ctx, &reply); err != nil {
		return err
	}

	goThread.SolutionReplyID = &reply.ID
	goThread.LastRepliedAt = now.Add(-5 * time.Minute)
	return model.Save(ctx, &goThread)
}
