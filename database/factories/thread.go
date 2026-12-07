package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Thread = factory.New(func(fake *factory.Faker) models.Thread {
	return models.Thread{
		Title:         fake.Sentence(),
		Body:          fake.Paragraph(),
		LastRepliedAt: fake.Now(),
	}
}).For("user", User).For("category", Category)
