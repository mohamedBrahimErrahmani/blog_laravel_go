package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Notification = factory.New(func(fake *factory.Faker) models.Notification {
	return models.Notification{
		Kind:    models.NotificationKindReplyPosted,
		Message: fake.Sentence(),
	}
}).For("user", User).For("actor", User).For("thread", Thread)
