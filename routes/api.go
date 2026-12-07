package routes

import (
	"time"

	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/webhooks"
	"app/services"
	webhookmw "app/webhooks"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Get("/version", version)

	route.Middleware(
		webhookmw.VerifyHMAC{
			Header: "X-Hub-Signature-256",
			Prefix: "sha256=",
			SecretsFunc: func(r *web.Request) ([]string, error) {
				return []string{services.From(r).WebhookSecret}, nil
			},
		},
		webhookmw.Idempotent{
			Header: "X-GitHub-Delivery",
			Scope:  "github",
			TTL:    24 * time.Hour,
		},
	).Post("/webhooks/github", webhooks.Store)
}

func version(*web.Request) *web.Response {
	return web.JSON(map[string]string{"laravel": laravel.Version})
}
