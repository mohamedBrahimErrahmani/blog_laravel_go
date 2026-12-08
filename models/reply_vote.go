package models

import "time"

type ReplyVote struct {
	ID        int64     `json:"id"`
	ReplyID   int64     `json:"reply_id"`
	UserID    int64     `json:"user_id"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	Reply *Reply `json:"reply,omitzero" model:"belongs_to"`
	User  *User  `json:"user,omitzero" model:"belongs_to"`
}
