package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
)

type Thread struct {
	ID              int64     `json:"id"`
	UserID          int64     `json:"user_id"`
	CategoryID      int64     `json:"category_id"`
	Title           string    `json:"title"`
	Body            string    `json:"body"`
	IsPinned        bool      `json:"is_pinned" db:",default"`
	IsLocked        bool      `json:"is_locked" db:",default"`
	SolutionReplyID *int64    `json:"solution_reply_id"`
	LastRepliedAt   time.Time `json:"last_replied_at"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`

	User         *User        `json:"user,omitzero" model:"belongs_to"`
	Category     *Category    `json:"category,omitzero" model:"belongs_to"`
	Replies      []Reply      `json:"replies,omitzero" model:"has_many"`
	RepliesCount *int         `json:"replies_count,omitzero" model:"count"`
	Votes        []ThreadVote `json:"votes,omitzero" model:"has_many"`
	VotesCount   *int         `json:"votes_count,omitzero" model:"count"`
}

func UpdateThread(thread *Thread) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(ownsThreadOrAdmin(user, thread))
	}
}

func DeleteThread(thread *Thread) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(ownsThreadOrAdmin(user, thread))
	}
}

func LockThread(thread *Thread) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(ownsThreadOrAdmin(user, thread))
	}
}

func PinThread() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.IsAdmin)
	}
}

func MarkThreadSolution(thread *Thread) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(ownsThreadOrAdmin(user, thread))
	}
}

func ownsThreadOrAdmin(user *User, thread *Thread) bool {
	return user.IsAdmin || user.ID == thread.UserID
}
