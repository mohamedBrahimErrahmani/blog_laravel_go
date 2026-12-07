package webhooks

import (
	"net/http"

	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

// IncomingEvent represents a minimal validated webhook payload.
type IncomingEvent struct {
	Event string `json:"event"`
}

func (e *IncomingEvent) Rules() validation.Rules {
	return validation.For(e,
		rule.Field(&e.Event, rule.Required, rule.Max(120)),
	)
}

// Store validates the incoming webhook payload after middleware verification.
func Store(r *web.Request) *web.Response {
	payload, err := r.Validate[IncomingEvent]()
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"received": true,
		"event":    payload.Event,
		"delivery": r.Header.Get("X-GitHub-Delivery"),
	}).WithStatus(http.StatusAccepted)
}
