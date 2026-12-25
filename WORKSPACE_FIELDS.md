# Postman Workspace Fields — paste-ready

## Team / publisher profile

| Field | Value |
| --- | --- |
| Team Name | `Rewuu` |
| Handle | `rewuu` |
| Website | `https://rewuu.com` |
| Bio | `Rewuu Feedback Forms is AI customer feedback software from Rewuu. This collection calls the Rewuu Feedback Forms REST API: list and read customer feedback conversations, and send events that start them.` |
| Contact email | `madashti23@gmail.com` |
| Team URL | `https://www.postman.com/rewuu` |

## Workspace

| Field | Value |
| --- | --- |
| Workspace Name | `Rewuu Feedback Forms API` |
| Workspace type | `Public` |
| Description | `Postman collection for the Rewuu Feedback Forms REST API: GET /conversations, GET /conversations/{id}, POST /events. Base URL https://rewuu.com/api/rest/v1. Docs https://rewuu.com/docs/api` |
| Collection | `rewuu-feedback-forms.postman_collection.json` |
| Environment | `rewuu-production.postman_environment.json` |
| Website | `https://rewuu.com` |

## Profile / workspace overview text

Paste into the Public Workspace Overview:

```
Rewuu Feedback Forms API

Rewuu Feedback Forms is AI customer feedback software from Rewuu.

This workspace holds a Postman collection for the Rewuu Feedback Forms REST API:
- GET /conversations — list conversations, newest first
- GET /conversations/{id} — read one conversation
- POST /events — send an event that may start a conversation for a published form

Base URL: https://rewuu.com/api/rest/v1
Set the rewuuApiKey collection variable to your own Rewuu API key.
Docs: https://rewuu.com/docs/api
Website: https://rewuu.com
Privacy: https://rewuu.com/privacy
Terms: https://rewuu.com/terms
```

## Public toggle steps

1. Sign in at https://identity.getpostman.com/login with `madashti23@gmail.com`.
2. Open the team profile and set Team Name `Rewuu`, Handle `rewuu`, Website `https://rewuu.com`, and paste the Bio above.
3. Create or rename the workspace to `Rewuu Feedback Forms API`.
4. Import `rewuu-feedback-forms.postman_collection.json` and `rewuu-production.postman_environment.json`, then add the collection to the workspace.
5. Open Workspace settings → Visibility → choose **Public** → Save.
6. Open the collection → **Publish** (or Share → Publish to Public API Network), choose this workspace, and complete the publish dialog. On the Free plan the public workspace and its collection are visible on the Public API Network with green checks.
7. Confirm the published collection appears under https://www.postman.com/rewuu and that the workspace overview links back to https://rewuu.com.

Notes:
- Free plan ($0) supports Public workspaces and Public API Network publishing. No payment or paid plan is needed.
- The collection and environment contain no secrets: `rewuuApiKey` is an empty placeholder.
