package factories

import (
	"go.laravel.com/factory"
	"go.laravel.com/str"

	"app/models"
)

var Category = factory.New(func(fake *factory.Faker) models.Category {
	name := fake.Unique().Word() + " " + fake.Word()
	desc := fake.Sentence()

	return models.Category{
		Name:        str.Title(name),
		Slug:        str.Slug(name),
		Description: &desc,
		Color:       "indigo",
	}
})
