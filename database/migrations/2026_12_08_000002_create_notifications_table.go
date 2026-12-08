package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createNotificationsTable(ctx context.Context) error {
	return schema.Create(ctx, "notifications", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.ForeignID("actor_id").References("users").CascadeOnDelete()
		table.ForeignID("thread_id").Constrained().CascadeOnDelete()
		table.ForeignID("reply_id").Nullable().Constrained().NullOnDelete()
		table.String("kind")
		table.String("message")
		table.Timestamp("read_at").Nullable()
		table.Timestamps()

		table.Index("user_id", "read_at", "created_at")
	})
}
