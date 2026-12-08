package models

import "time"

const (
	NotificationKindReplyPosted    = "reply_posted"
	NotificationKindSolutionMarked = "solution_marked"
)

type Notification struct {
	ID        int64      `json:"id"`
	UserID    int64      `json:"user_id"`
	ActorID   int64      `json:"actor_id"`
	ThreadID  int64      `json:"thread_id"`
	ReplyID   *int64     `json:"reply_id"`
	Kind      string     `json:"kind"`
	Message   string     `json:"message"`
	ReadAt    *time.Time `json:"read_at"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`

	User   *User   `json:"user,omitzero" model:"belongs_to"`
	Actor  *User   `json:"actor,omitzero" model:"belongs_to,foreign_key=actor_id"`
	Thread *Thread `json:"thread,omitzero" model:"belongs_to"`
	Reply  *Reply  `json:"reply,omitzero" model:"belongs_to"`
}
