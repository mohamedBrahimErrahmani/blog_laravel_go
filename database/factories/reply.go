package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Reply = factory.New(func(fake *factory.Faker) models.Reply {
	return models.Reply{
		Body: fake.Paragraph(),
	}
}).For("user", User).For("thread", Thread)
