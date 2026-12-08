package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
)

type Reply struct {
	ID        int64     `json:"id"`
	ThreadID  int64     `json:"thread_id"`
	UserID    int64     `json:"user_id"`
	Body      string    `json:"body"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	Thread     *Thread     `json:"thread,omitzero" model:"belongs_to"`
	User       *User       `json:"user,omitzero" model:"belongs_to"`
	Votes      []ReplyVote `json:"votes,omitzero" model:"has_many"`
	VotesCount *int        `json:"votes_count,omitzero" model:"count"`
}

func UpdateReply(reply *Reply) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.IsAdmin || user.ID == reply.UserID)
	}
}

func DeleteReply(reply *Reply) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.IsAdmin || user.ID == reply.UserID)
	}
}
