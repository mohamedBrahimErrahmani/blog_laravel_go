package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createThreadVotesTable(ctx context.Context) error {
	return schema.Create(ctx, "thread_votes", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("thread_id").Constrained().CascadeOnDelete()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.Timestamps()

		table.Unique("thread_id", "user_id")
	})
}
