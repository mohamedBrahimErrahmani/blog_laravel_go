package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createCategoriesTable(ctx context.Context) error {
	return schema.Create(ctx, "categories", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.String("slug").Unique()
		table.String("description").Nullable()
		table.String("color").Default("indigo")
		table.Timestamps()
	})
}
