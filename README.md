# Rewuu Feedback Forms API — Postman Collection

Postman collection for the **Rewuu Feedback Forms** REST API.

**Rewuu Feedback Forms** is **AI customer feedback software** from [Rewuu](https://rewuu.com). This collection covers the three endpoints of the public API:

| Request | Method | Path |
| --- | --- | --- |
| List conversations | `GET` | `/conversations` |
| Get one conversation | `GET` | `/conversations/{id}` |
| Send an event | `POST` | `/events` |

- Company: Rewuu
- Product: Rewuu Feedback Forms
- Category: AI customer feedback software
- Base URL: `https://rewuu.com/api/rest/v1`
- Home page: https://rewuu.com
- API docs: https://rewuu.com/docs/api
- Privacy: https://rewuu.com/privacy
- Terms: https://rewuu.com/terms
- Repository: https://github.com/madashti23/rewuu-postman-collection

## Files

- `rewuu-feedback-forms.postman_collection.json` — Postman Collection v2.1.0
- `rewuu-production.postman_environment.json` — environment template (`baseUrl`, empty `rewuuApiKey`, `formId`)
- `WORKSPACE_FIELDS.md` — paste-ready Postman team profile and workspace fields

## Set your API key

Create an API key in the Rewuu dashboard under Settings > Integrations > API keys at https://rewuu.com/dashboard/settings?section=integrations&view=keys.

Then either import `rewuu-production.postman_environment.json` and fill the empty `rewuuApiKey` value, or edit the collection variables:

- `baseUrl` — `https://rewuu.com/api/rest/v1`
- `rewuuApiKey` — your Rewuu API key

The key is sent as a Bearer token. A read-only key can list and read conversations; a full-access key is needed to send events. No key is stored in this repository.

## Import

1. In Postman, choose **Import** and select `rewuu-feedback-forms.postman_collection.json`.
2. Import `rewuu-production.postman_environment.json` and select the **Rewuu Production** environment.
3. Set `rewuuApiKey` (and optionally `formId`) to your own values.

## Endpoints

### List conversations

`GET {{baseUrl}}/conversations`

Conversations, newest first. A conversation the Rewuu inbox does not show is not returned, for example one the customer withdrew, one deleted or marked as junk, or one past its keeping.

Optional query parameters: `form_id`, `since`, `limit` (1 to 50, default 20), `cursor`. Lists come a page at a time as `data` and `next_cursor`; pass the cursor back to read the next page. It is `null` on the last page.

### Get one conversation

`GET {{baseUrl}}/conversations/{id}`

One conversation, as the business reads it now: the questions the form asked, the customer's own answers, and the details the customer chose to share.

### Send an event

`POST {{baseUrl}}/events`

Tells Rewuu that something happened, such as a completed visit or a delivered order. The named form's rules decide whether a conversation starts. Send a full-access API key. When a conversation starts, the response carries the individual link for your system to send to the customer.

The `Idempotency-Key` header is recommended on every call: a retry with the same key and body replays the recorded result instead of creating another event. The link expires after 14 days or on the form's end date, whichever comes first, so check `expires_at` before sending it.

## License

MIT — see `LICENSE`.
