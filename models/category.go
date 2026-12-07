package models

import "time"

type Category struct {
	ID          int64     `json:"id"`
	Name        string    `json:"name"`
	Slug        string    `json:"slug"`
	Description *string   `json:"description"`
	Color       string    `json:"color" db:",default"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`

	Threads      []Thread `json:"threads,omitzero" model:"has_many"`
	ThreadsCount *int     `json:"threads_count,omitzero" model:"count"`
}
