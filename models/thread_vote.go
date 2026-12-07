package models

import "time"

type ThreadVote struct {
	ID        int64     `json:"id"`
	ThreadID  int64     `json:"thread_id"`
	UserID    int64     `json:"user_id"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	Thread *Thread `json:"thread,omitzero" model:"belongs_to"`
	User   *User   `json:"user,omitzero" model:"belongs_to"`
}
