# Webhook Verification & Idempotency

- [Introduction](#introduction)
- [Verifying HMAC Signatures (`VerifyHMAC`)](#verifying-hmac-signatures)
    - [Configuration](#verify-hmac-configuration)
    - [GitHub Example](#github-example)
    - [Stripe Example](#stripe-example)
- [Preventing Duplicate Deliveries (`Idempotent`)](#preventing-duplicate-deliveries)
    - [Configuration](#idempotent-configuration)
    - [Failure & Retry Behavior](#failure-and-retry-behavior)
- [Security Considerations](#security-considerations)

<a name="introduction"></a>
## Introduction

Incoming webhooks should be authenticated before your handler runs and deduplicated so retries from the sender do not repeat side effects. The `webhooks` package provides two independent middleware structs that compose cleanly on any route:

- `VerifyHMAC`: verifies HMAC-SHA256 signatures, checks optional timestamp replay windows, and restores `r.Body` so handlers can still validate or bind the raw payload.
- `Idempotent`: serializes concurrent deliveries with an atomic cache lock and replays cached `2xx` responses for duplicate delivery keys.

> [!NOTE]
> If you register webhook routes on `routes/web.go` instead of `routes/api.go`, exclude the path in `middleware.ValidateCSRFToken{Except: []string{"webhooks/*"}}` so third-party POST requests are not rejected with `419`.

<a name="verifying-hmac-signatures"></a>
## Verifying HMAC Signatures

`VerifyHMAC` computes HMAC-SHA256 over the raw request body (or a custom payload built by `Message`), compares digests in constant time using `hmac.Equal`, and restores `r.Body` before calling `next(r)`.

<a name="verify-hmac-configuration"></a>
### Configuration

| Field | Default | Description |
| --- | --- | --- |
| `Secret` | `""` | Shared signing secret. |
| `Secrets` | `nil` | Additional valid secrets for zero-downtime key rotation. |
| `SecretsFunc` | `nil` | Dynamic secret resolver `func(r *web.Request) ([]string, error)` (e.g., from `services.From(r)`). |
| `Header` | `"X-Signature-256"` | Request header carrying the digest. |
| `Prefix` | `""` | Prefix stripped before decoding (e.g., `"sha256="` or `"v0="`). |
| `Encoding` | `HexSignature` | Digest encoding (`HexSignature` or `Base64Signature`). |
| `TimestampHeader` | `""` | Optional header carrying a Unix epoch or RFC3339 timestamp. |
| `Tolerance` | `5 * time.Minute` | Allowed clock skew when validating timestamps against `date.Now(r)`. |
| `Message` | `nil` | Optional hook `func(r *web.Request, body []byte) ([]byte, error)` to customize the signed payload. |
| `Extract` | `nil` | Optional hook `func(r *web.Request) ([]string, time.Time, error)` for packed headers like Stripe's `Stripe-Signature`. |

<a name="github-example"></a>
### GitHub Example

GitHub sends the digest in `X-Hub-Signature-256` with a `sha256=` prefix and a unique delivery ID in `X-GitHub-Delivery`:

```go
route.Middleware(
	webhooks.VerifyHMAC{
		Header: "X-Hub-Signature-256",
		Prefix: "sha256=",
		SecretsFunc: func(r *web.Request) ([]string, error) {
			return []string{services.From(r).GitHubWebhookSecret}, nil
		},
	},
	webhooks.Idempotent{
		Header: "X-GitHub-Delivery",
		Scope:  "github",
		TTL:    24 * time.Hour,
	},
).Post("/webhooks/github", githubwebhooks.Store)
```

<a name="stripe-example"></a>
### Stripe Example

Stripe packs the timestamp and one or more `v1` signatures into `Stripe-Signature` (`t=1700000000,v1=...`) and signs `"<timestamp>.<rawBody>"`:

```go
route.Middleware(
	webhooks.VerifyHMAC{
		Tolerance: 5 * time.Minute,
		SecretsFunc: func(r *web.Request) ([]string, error) {
			return []string{services.From(r).StripeWebhookSecret}, nil
		},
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
					if sec, err := strconv.ParseInt(v, 10, 64); err == nil {
						ts = time.Unix(sec, 0).UTC()
					}
				case "v1":
					sigs = append(sigs, v)
				}
			}

			return sigs, ts, nil
		},
		Message: func(r *web.Request, body []byte) ([]byte, error) {
			for part := range strings.SplitSeq(r.Header.Get("Stripe-Signature"), ",") {
				k, v, _ := strings.Cut(strings.TrimSpace(part), "=")
				if k == "t" {
					return []byte(v + "." + string(body)), nil
				}
			}

			return body, nil
		},
	},
	webhooks.Idempotent{
		Header: "Stripe-Request-Id",
		Scope:  "stripe",
		TTL:    24 * time.Hour,
	},
).Post("/webhooks/stripe", stripewebhooks.Store)
```

<a name="preventing-duplicate-deliveries"></a>
## Preventing Duplicate Deliveries

`Idempotent` reads a delivery or idempotency key from a request header, acquires an atomic cache lock (`cache.AtomicLock`), and stores the response only when the handler succeeds (`2xx`).

<a name="idempotent-configuration"></a>
### Configuration

| Field | Default | Description |
| --- | --- | --- |
| `Header` | `"Idempotency-Key"` | Header carrying the delivery/idempotency key. |
| `Prefix` | `"idempotent:"` | Prefix for cache and lock keys. |
| `Store` | `""` | Named cache store via `cache.Use(Store)`; empty uses the default store. |
| `TTL` | `24 * time.Hour` | How long completed responses are remembered. |
| `LockTTL` | `30 * time.Second` | Maximum lifetime of the in-flight execution lock. |
| `LockWait` | `0` | Wait duration for concurrent requests (`0` returns `409 Conflict` immediately; `> 0` blocks up to `LockWait` or returns `423 Locked`). |
| `Scope` | `Method + ":" + Path` | Isolates keys across endpoints or providers. |
| `AllowMissing` | `false` | Passes requests through when `Header` is absent instead of returning `400 Bad Request`. |
| `FailOpen` | `false` | Proceeds when the cache backend errors instead of returning `503 Service Unavailable`. |
| `MaxBodyBytes` | `64 KiB` | Max cached response body size (negative caches status only). |
| `ShouldCache` | `2xx` | Custom predicate deciding whether a response marks the key completed. |

<a name="failure-and-retry-behavior"></a>
### Failure & Retry Behavior

- **Handler failures (`5xx`, `422`, or panics):** The lock is released immediately and the key is **not** marked completed, allowing the webhook sender's retry to execute normally.
- **Concurrent deliveries:** Only one request executes `next(r)`. Concurrent duplicates receive `409 Conflict` when `LockWait == 0`, or wait and receive the cached response (`X-Idempotent-Replay: true`) when `LockWait > 0`.
- **Cache unavailable:** Fails closed with `503 Service Unavailable` by default so senders retry safely later (unless `FailOpen: true`).

<a name="security-considerations"></a>
## Security Considerations

- **Never leave secrets empty:** `VerifyHMAC` rejects requests with `500` if no non-empty secret is configured, preventing empty-key signature forgery.
- **Run `VerifyHMAC` before `Idempotent`:** Always authenticate the signature *before* acquiring locks or touching the cache so unauthenticated attackers cannot exhaust cache keys or trigger lock contention.
- **Enforce body limits:** `VerifyHMAC` respects the route's `web.Limits{Body: ...}` (`413` on oversized payloads). Keep webhook handlers fast by validating and dispatching work to a queued job (`jobs/`).
- **Use `date.Now(r)` in tests:** Because `VerifyHMAC` reads the application clock via `date.Now(r)`, `laraveltest.Travel` and `laraveltest.TravelTo` work deterministically without sleeping.
