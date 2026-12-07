package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/hash"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestUsersCanRegisterAndLogOut(t *testing.T) {
	client := tests.New(t)

	client.Post("/register", url.Values{
		"name":                  {"Alice"},
		"email":                 {"alice@example.com"},
		"password":              {"secret123"},
		"password_confirmation": {"secret123"},
	}).AssertRedirect("/").AssertAuthenticated()

	client.AssertDatabaseHas("users", db.Values{
		"name":  "Alice",
		"email": "alice@example.com",
	})

	client.Post("/logout", nil).AssertRedirect("/").AssertGuest()
}

func TestRegistrationValidatesInput(t *testing.T) {
	client := tests.New(t)

	client.Post("/register", url.Values{
		"name":                  {""},
		"email":                 {"not-an-email"},
		"password":              {"short"},
		"password_confirmation": {"mismatch"},
	}).AssertInvalid("name", "email", "password")
}

func TestUsersCanLogInWithValidCredentials(t *testing.T) {
	client := tests.New(t)
	hashed, err := hash.Make(client.Context(), "secret123")
	if err != nil {
		t.Fatal(err)
	}
	user := client.Create(factories.User, func(u *models.User) {
		u.Email = "bob@example.com"
		u.Password = hashed
	})

	client.Post("/login", url.Values{
		"email":    {"bob@example.com"},
		"password": {"wrong-password"},
	}).AssertInvalid("email").AssertGuest()

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"secret123"},
	}).AssertRedirect("/").AssertAuthenticatedAs(&user)
}
