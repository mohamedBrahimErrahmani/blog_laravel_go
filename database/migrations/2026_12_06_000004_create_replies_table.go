package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createRepliesTable(ctx context.Context) error {
	err := schema.Create(ctx, "replies", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("thread_id").Constrained().CascadeOnDelete()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.Text("body")
		table.Timestamps()

		table.Index("thread_id", "created_at")
	})
	if err != nil {
		return err
	}

	return schema.Alter(ctx, "threads", func(table *schema.Blueprint) {
		table.ForeignID("solution_reply_id").Nullable().References("replies").NullOnDelete()
	})
}
