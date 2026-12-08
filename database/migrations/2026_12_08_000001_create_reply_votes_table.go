package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createReplyVotesTable(ctx context.Context) error {
	return schema.Create(ctx, "reply_votes", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("reply_id").Constrained().CascadeOnDelete()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.Timestamps()

		table.Unique("reply_id", "user_id")
	})
}
