package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createThreadsTable(ctx context.Context) error {
	return schema.Create(ctx, "threads", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.ForeignID("category_id").Constrained().CascadeOnDelete()
		table.String("title")
		table.Text("body")
		table.Boolean("is_pinned").Default(false)
		table.Boolean("is_locked").Default(false)
		table.Timestamp("last_replied_at")
		table.Timestamps()

		table.Index("category_id", "is_pinned", "last_replied_at")
		table.Index("user_id")
	})
}
