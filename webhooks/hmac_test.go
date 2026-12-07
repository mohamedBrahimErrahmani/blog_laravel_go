package webhooks_test

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"io"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
	"time"

	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/laraveltest"
	"go.laravel.com/routing"
	"go.laravel.com/web"
	"go.laravel.com/webtest"

	"app/webhooks"
)

func signHex(secret string, payload []byte) string {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(payload)

	return hex.EncodeToString(mac.Sum(nil))
}

func signBase64(secret string, payload []byte) string {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(payload)

	return base64.StdEncoding.EncodeToString(mac.Sum(nil))
}

func newHMACClient(t *testing.T, mw webhooks.VerifyHMAC, handler web.Handler, configure ...func(*routing.Route)) *laraveltest.Client {
	t.Helper()

	return laraveltest.New(t, laravel.Options{
		Routes: laravel.Routes{
			API: func(route *routing.Router, _ *config.Config) {
				r := route.Middleware(mw).Post("/hook", handler)
				for _, fn := range configure {
					fn(r)
				}
			},
		},
	}, laraveltest.Env(map[string]string{
		"APP_ENV":           "testing",
		"DATABASE_URL":      "",
		"QUEUE_CONNECTION":  "sync",
		"CACHE_STORE":       "memory",
		"SESSION_DRIVER":    "memory",
		"OTEL_SDK_DISABLED": "true",
	}))
}

func postRaw(client *laraveltest.Client, path string, body string, headers map[string]string) *webtest.Response {
	req := httptest.NewRequest(http.MethodPost, path, strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	for k, v := range headers {
		req.Header.Set(k, v)
	}

	return client.Do(req)
}

func TestVerifyHMACAcceptsValidSignatureAndPreservesBody(t *testing.T) {
	const secret = "top-secret"
	body := `{"event":"push","repo":"go-framework"}`

	client := newHMACClient(t, webhooks.VerifyHMAC{
		Header: "X-Hub-Signature-256",
		Prefix: "sha256=",
		Secret: secret,
	}, func(r *web.Request) *web.Response {
		raw, err := io.ReadAll(r.Body)
		if err != nil {
			return web.Fail(err)
		}

		return web.Text(string(raw))
	})

	sig := "sha256=" + signHex(secret, []byte(body))
	postRaw(client, "/api/hook", body, map[string]string{
		"X-Hub-Signature-256": sig,
	}).AssertOK().AssertSee(body)
}

func TestVerifyHMACRejectsInvalidMissingAndTamperedSignatures(t *testing.T) {
	const secret = "top-secret"
	body := `{"event":"push"}`

	client := newHMACClient(t, webhooks.VerifyHMAC{
		Header: "X-Hub-Signature-256",
		Prefix: "sha256=",
		Secret: secret,
	}, func(r *web.Request) *web.Response {
		return web.Text("ok")
	})

	// Missing header
	postRaw(client, "/api/hook", body, nil).AssertForbidden()

	// Wrong prefix
	postRaw(client, "/api/hook", body, map[string]string{
		"X-Hub-Signature-256": signHex(secret, []byte(body)),
	}).AssertForbidden()

	// Malformed hex
	postRaw(client, "/api/hook", body, map[string]string{
		"X-Hub-Signature-256": "sha256=not-hex",
	}).AssertForbidden()

	// Wrong secret
	postRaw(client, "/api/hook", body, map[string]string{
		"X-Hub-Signature-256": "sha256=" + signHex("wrong", []byte(body)),
	}).AssertForbidden()

	// Tampered body
	postRaw(client, "/api/hook", `{"event":"tampered"}`, map[string]string{
		"X-Hub-Signature-256": "sha256=" + signHex(secret, []byte(body)),
	}).AssertForbidden()
}

func TestVerifyHMACRequiresNonEmptySecret(t *testing.T) {
	body := `{"event":"push"}`
	client := newHMACClient(t, webhooks.VerifyHMAC{
		Header: "X-Signature-256",
	}, func(r *web.Request) *web.Response {
		return web.Text("ok")
	})

	postRaw(client, "/api/hook", body, map[string]string{
		"X-Signature-256": signHex("", []byte(body)),
	}).AssertStatus(http.StatusInternalServerError)
}

func TestVerifyHMACSupportsBase64AndSecretRotation(t *testing.T) {
	body := `{"event":"invoice.paid"}`
	client := newHMACClient(t, webhooks.VerifyHMAC{
		Header:   "X-Webhook-Sig",
		Encoding: webhooks.Base64Signature,
		Secrets:  []string{"old-secret", "new-secret"},
	}, func(r *web.Request) *web.Response {
		return web.Text("ok")
	})

	postRaw(client, "/api/hook", body, map[string]string{
		"X-Webhook-Sig": signBase64("old-secret", []byte(body)),
	}).AssertOK()

	postRaw(client, "/api/hook", body, map[string]string{
		"X-Webhook-Sig": signBase64("new-secret", []byte(body)),
	}).AssertOK()

	postRaw(client, "/api/hook", body, map[string]string{
		"X-Webhook-Sig": signBase64("unknown-secret", []byte(body)),
	}).AssertForbidden()
}

func TestVerifyHMACValidatesTimestampAndReplayWindow(t *testing.T) {
	const secret = "slack-secret"
	body := `{"type":"event_callback"}`
	now := time.Date(2026, 12, 6, 12, 0, 0, 0, time.UTC)

	client := newHMACClient(t, webhooks.VerifyHMAC{
		Header:          "X-Slack-Signature",
		Prefix:          "v0=",
		TimestampHeader: "X-Slack-Request-Timestamp",
		Tolerance:       5 * time.Minute,
		Secret:          secret,
		Message: func(r *web.Request, raw []byte) ([]byte, error) {
			return []byte("v0:" + r.Header.Get("X-Slack-Request-Timestamp") + ":" + string(raw)), nil
		},
	}, func(r *web.Request) *web.Response {
		return web.Text("ok")
	}).TravelTo(now)

	makeHeaders := func(ts time.Time) map[string]string {
		tsStr := strconv.FormatInt(ts.Unix(), 10)
		payload := []byte("v0:" + tsStr + ":" + body)

		return map[string]string{
			"X-Slack-Request-Timestamp": tsStr,
			"X-Slack-Signature":         "v0=" + signHex(secret, payload),
		}
	}

	// Within tolerance
	postRaw(client, "/api/hook", body, makeHeaders(now.Add(-2*time.Minute))).AssertOK()

	// Expired (> 5m old)
	postRaw(client, "/api/hook", body, makeHeaders(now.Add(-6*time.Minute))).AssertForbidden()

	// Too far in future (> 5m ahead)
	postRaw(client, "/api/hook", body, makeHeaders(now.Add(6*time.Minute))).AssertForbidden()

	// Invalid timestamp
	postRaw(client, "/api/hook", body, map[string]string{
		"X-Slack-Request-Timestamp": "not-a-timestamp",
		"X-Slack-Signature":         "v0=" + signHex(secret, []byte(body)),
	}).AssertForbidden()
}

func TestVerifyHMACSupportsCustomExtractHookAndBodyLimits(t *testing.T) {
	const secret = "stripe-secret"
	body := `{"id":"evt_123"}`
	now := time.Date(2026, 12, 6, 12, 0, 0, 0, time.UTC)

	client := newHMACClient(t, webhooks.VerifyHMAC{
		Secret:    secret,
		Tolerance: 5 * time.Minute,
		Extract: func(r *web.Request) ([]string, time.Time, error) {
			var ts time.Time
			var sigs []string
			for part := range strings.SplitSeq(r.Header.Get("Stripe-Signature"), ",") {
				k, v, ok := strings.Cut(strings.TrimSpace(part), "=")
				if !ok {
					continue
				}
				switch k {
				case "t":
					sec, err := strconv.ParseInt(v, 10, 64)
					if err == nil {
						ts = time.Unix(sec, 0).UTC()
					}
				case "v1":
					sigs = append(sigs, v)
				}
			}

			return sigs, ts, nil
		},
		Message: func(r *web.Request, raw []byte) ([]byte, error) {
			for part := range strings.SplitSeq(r.Header.Get("Stripe-Signature"), ",") {
				k, v, _ := strings.Cut(strings.TrimSpace(part), "=")
				if k == "t" {
					return []byte(v + "." + string(raw)), nil
				}
			}

			return raw, nil
		},
	}, func(r *web.Request) *web.Response {
		return web.Text("ok")
	}, func(r *routing.Route) {
		r.Limits(web.Limits{Body: 64})
	}).TravelTo(now)

	tsStr := strconv.FormatInt(now.Unix(), 10)
	sig := signHex(secret, []byte(tsStr+"."+body))
	postRaw(client, "/api/hook", body, map[string]string{
		"Stripe-Signature": "t=" + tsStr + ",v1=0000000000000000000000000000000000000000000000000000000000000000,v1=" + sig,
	}).AssertOK()

	// Exceeding Limits.Body returns 413 Payload Too Large
	largeBody := `{"data":"` + strings.Repeat("a", 128) + `"}`
	largeSig := signHex(secret, []byte(tsStr+"."+largeBody))
	postRaw(client, "/api/hook", largeBody, map[string]string{
		"Stripe-Signature": "t=" + tsStr + ",v1=" + largeSig,
	}).AssertStatus(http.StatusRequestEntityTooLarge)
}
