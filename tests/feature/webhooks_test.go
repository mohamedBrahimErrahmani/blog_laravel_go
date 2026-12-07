package feature_test

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"go.laravel.com/laraveltest"

	"app/tests"
)

func signGitHub(secret, body string) string {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(body))

	return "sha256=" + hex.EncodeToString(mac.Sum(nil))
}

func TestGitHubWebhookVerifiesSignatureAndDeduplicatesDeliveries(t *testing.T) {
	const secret = "test-github-secret"
	client := tests.New(t, laraveltest.Env(map[string]string{
		"WEBHOOK_SECRET": secret,
	}))

	// Unsigned request is rejected before reaching handler
	unsigned := httptest.NewRequest(http.MethodPost, "/api/webhooks/github", strings.NewReader(`{"event":"push"}`))
	unsigned.Header.Set("Content-Type", "application/json")
	client.Do(unsigned).AssertForbidden()

	// Valid signature with invalid JSON input returns 422 and is not cached as completed
	invalidBody := `{}`
	invalidReq := httptest.NewRequest(http.MethodPost, "/api/webhooks/github", strings.NewReader(invalidBody))
	invalidReq.Header.Set("Content-Type", "application/json")
	invalidReq.Header.Set("X-Hub-Signature-256", signGitHub(secret, invalidBody))
	invalidReq.Header.Set("X-GitHub-Delivery", "delivery-1")
	client.Do(invalidReq).AssertStatus(http.StatusUnprocessableEntity)

	// Valid request with the same delivery ID executes and returns 202 Accepted
	validBody := `{"event":"push"}`
	validReq := httptest.NewRequest(http.MethodPost, "/api/webhooks/github", strings.NewReader(validBody))
	validReq.Header.Set("Content-Type", "application/json")
	validReq.Header.Set("X-Hub-Signature-256", signGitHub(secret, validBody))
	validReq.Header.Set("X-GitHub-Delivery", "delivery-1")
	first := client.Do(validReq).AssertStatus(http.StatusAccepted).AssertJSON(map[string]any{
		"received": true,
		"event":    "push",
		"delivery": "delivery-1",
	})
	if first.Header.Get("X-Idempotent-Replay") != "" {
		t.Errorf("expected first accepted delivery not to be marked as replay")
	}

	// Duplicate delivery replays the cached 202 response
	dupReq := httptest.NewRequest(http.MethodPost, "/api/webhooks/github", strings.NewReader(validBody))
	dupReq.Header.Set("Content-Type", "application/json")
	dupReq.Header.Set("X-Hub-Signature-256", signGitHub(secret, validBody))
	dupReq.Header.Set("X-GitHub-Delivery", "delivery-1")
	dup := client.Do(dupReq).AssertStatus(http.StatusAccepted).AssertJSON(map[string]any{
		"received": true,
		"event":    "push",
		"delivery": "delivery-1",
	})
	if dup.Header.Get("X-Idempotent-Replay") != "true" {
		t.Errorf("expected duplicate delivery to return X-Idempotent-Replay: true")
	}
}
