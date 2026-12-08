package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/lockedthreads"
	"app/handlers/notifications"
	"app/handlers/pinnedthreads"
	"app/handlers/readnotifications"
	"app/handlers/registrations"
	"app/handlers/replies"
	"app/handlers/replyvotes"
	"app/handlers/sessions"
	"app/handlers/threads"
	"app/handlers/threadsolutions"
	"app/handlers/threadvotes"
	"app/handlers/users"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", threads.Index).Name("home")
	route.Get("/threads", threads.Index).Name("threads.index")
	route.Get("/users/{user}", users.Show).Name("users.show")

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store)
		route.Get("/register", registrations.Create).Name("register")
		route.Post("/register", registrations.Store)
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Post("/logout", sessions.Destroy).Name("logout")

		route.Get("/threads/create", threads.Create).Name("threads.create")
		route.Post("/threads", threads.Store).Name("threads.store")
		route.Get("/threads/{thread}/edit", threads.Edit).Name("threads.edit")
		route.Patch("/threads/{thread}", threads.Update).Name("threads.update")
		route.Delete("/threads/{thread}", threads.Destroy).Name("threads.destroy")

		route.Post("/threads/{thread}/replies", replies.Store).Name("replies.store")
		route.Patch("/replies/{reply}", replies.Update).Name("replies.update")
		route.Delete("/replies/{reply}", replies.Destroy).Name("replies.destroy")
		route.Post("/replies/{reply}/vote", replyvotes.Store).Name("replies.vote")
		route.Delete("/replies/{reply}/vote", replyvotes.Destroy).Name("replies.vote.destroy")

		route.Post("/threads/{thread}/lock", lockedthreads.Store).Name("threads.lock")
		route.Delete("/threads/{thread}/lock", lockedthreads.Destroy).Name("threads.unlock")

		route.Post("/threads/{thread}/pin", pinnedthreads.Store).Name("threads.pin")
		route.Delete("/threads/{thread}/pin", pinnedthreads.Destroy).Name("threads.unpin")

		route.Post("/threads/{thread}/solution", threadsolutions.Store).Name("threads.solution")
		route.Delete("/threads/{thread}/solution", threadsolutions.Destroy).Name("threads.solution.destroy")

		route.Post("/threads/{thread}/vote", threadvotes.Store).Name("threads.vote")
		route.Delete("/threads/{thread}/vote", threadvotes.Destroy).Name("threads.vote.destroy")

		route.Get("/notifications", notifications.Index).Name("notifications.index")
		route.Patch("/notifications/{notification}", notifications.Update).Name("notifications.update")
		route.Post("/notifications/read-all", readnotifications.Store).Name("notifications.readAll")
	})

	route.Get("/threads/{thread}", threads.Show).Name("threads.show")

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
