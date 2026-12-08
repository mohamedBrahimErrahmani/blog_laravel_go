package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
)

type User struct {
	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	RememberToken   *string    `json:"-"`
	IsAdmin         bool       `json:"is_admin" db:",default"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`

	Threads      []Thread `json:"threads,omitzero" model:"has_many"`
	ThreadsCount *int     `json:"threads_count,omitzero" model:"count"`
	Replies      []Reply  `json:"replies,omitzero" model:"has_many"`
	RepliesCount *int     `json:"replies_count,omitzero" model:"count"`
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}
