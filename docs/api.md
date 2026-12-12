# API contract draft

**Status:** Review draft. PANG Lythong and affected feature owners must approve
wire changes before implementation. Only `GET /health` is implemented today.
Paths below are relative to `/api/v1`; Swagger is available locally at
`/api/docs`.

## Shared rules

- JSON uses camelCase, UUID strings, UTC ISO-8601 timestamps, and the role,
  category, and status values in `packages/contracts/src/models.ts`.
- DTOs reject unknown fields. Path identifiers are UUIDs. Page numbers start at
  1; `pageSize` defaults to 20 and has a maximum of 100. Lists use
  `{ "items": [], "total": 0, "page": 1, "pageSize": 20 }`.
- Errors use `{ "statusCode": 400, "code": "VALIDATION_ERROR", "message":
"...", "requestId": "..." }`. `message` may also be an array of strings.
  Use 400 for invalid input, 401 for missing/expired login, 403 for forbidden
  actions, 404 for missing or inaccessible incident resources, 409 for duplicate
  email or invalid/concurrent transitions, and 429 for rate limits. Never
  include stack traces, password hashes, private object keys, or signed URLs in
  errors or logs.
- Session JWTs live in an HttpOnly, SameSite=Lax cookie, marked Secure over
  deployed HTTPS. Unsafe requests validate Origin and a CSRF token. The proposed
  `GET /auth/csrf` endpoint below lets the web app obtain a token before public
  registration/login and authenticated mutations; finalize token binding with
  the auth implementation before enabling those routes. Login and report/upload
  endpoints need rate limiting.

## Resource shapes

`UserView` is `{ id, email, displayName, role, createdAt }`; it never contains
`passwordHash`. `IncidentSummary` is the existing shared type: `{ id, category,
description, status, latitude, longitude, locationText, createdAt, updatedAt }`.
Coordinates and `locationText` may be null individually, subject to the location
rule below. An incident detail may add `reporterId`, attachment metadata,
assignment, and status history after the affected owners agree on role-specific
visibility. Attachment metadata is `{ id, contentType, sizeBytes, createdAt }`;
the private object key stays server-side.

## Endpoints

| Method and path                                | Access                           | Request                                                           | Success                                                        | Owner      |
| ---------------------------------------------- | -------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------- | ---------- |
| `GET /health`                                  | Public                           | None                                                              | 200 `{ status, service, timestamp }`                           | Foundation |
| `GET /auth/csrf`                               | Public                           | None                                                              | 200 `{ csrfToken }` (proposed addition)                        | Lythong    |
| `POST /auth/register`                          | Public                           | `{ email, password, displayName }`; role is never accepted        | 201 `UserView`                                                 | Lythong    |
| `POST /auth/login`                             | Public                           | `{ email, password }`                                             | 200 `UserView` and access cookie                               | Lythong    |
| `POST /auth/logout`                            | Authenticated                    | None                                                              | 204; clears cookie                                             | Lythong    |
| `GET /auth/me`                                 | Authenticated                    | None                                                              | 200 `UserView`                                                 | Lythong    |
| `POST /incidents`                              | CITIZEN                          | `{ category, description, latitude?, longitude?, locationText? }` | 201 `IncidentSummary` with `SUBMITTED` status                  | Odom       |
| `GET /incidents`                               | Authenticated                    | Query: `page`, `pageSize`, optional `status`, `category`          | 200 paginated `IncidentSummary`                                | Odom       |
| `GET /incidents/:id`                           | Owner, ADMIN, assigned RESPONDER | None                                                              | 200 incident detail                                            | Odom       |
| `POST /incidents/:id/verify`                   | ADMIN                            | No body                                                           | 200 updated incident                                           | Odom       |
| `POST /incidents/:id/reject`                   | ADMIN                            | `{ reason }`                                                      | 200 updated incident                                           | Odom       |
| `GET /users/responders`                        | ADMIN                            | None                                                              | 200 minimal `{ id, displayName }[]`                            | Lythong    |
| `POST /incidents/:id/assign`                   | ADMIN                            | `{ responderId }`                                                 | 200 updated incident                                           | Odom       |
| `POST /incidents/:id/start`                    | Assigned RESPONDER               | No body                                                           | 200 updated incident                                           | Odom       |
| `POST /incidents/:id/resolve`                  | Assigned RESPONDER               | `{ note }`                                                        | 200 updated incident                                           | Odom       |
| `POST /incidents/:id/attachments`              | CITIZEN owner                    | `multipart/form-data` with `photo` JPEG/PNG, at most 5 MB         | 201 attachment metadata                                        | Leangei    |
| `GET /incidents/:id/attachments/:attachmentId` | Owner, ADMIN, assigned RESPONDER | None                                                              | 200 `{ url, expiresAt }` with a short-lived private signed URL | Leangei    |
| `GET /statistics/summary`                      | ADMIN                            | None                                                              | 200 `{ total, byStatus }`, with one count per status           | Odom       |

`GET /incidents` scopes records in the API: citizens see their own, responders
see assigned incidents, and admins see all. Never trust a client-supplied role
or reporter ID. The create request must include either `locationText` or both
coordinates. Reject a single coordinate and out-of-range values. A photo is
optional and uploaded only after incident creation. Reject unsupported file
content and oversize uploads; do not trust filename or declared MIME type alone.

The allowed transition sequence is `SUBMITTED -> VERIFIED -> ASSIGNED ->
IN_PROGRESS -> RESOLVED`, with `SUBMITTED -> REJECTED` as the alternative.
Reject and resolve require nonempty notes. Invalid transitions return 409.
Assigning a non-responder returns 400 or 404 according to the reviewed error
policy; assigning an incident twice returns 409.

## Proposed validation limits for owner review

| Field                   | Draft limit                                                     |
| ----------------------- | --------------------------------------------------------------- |
| `displayName`           | 1–100 trimmed characters                                        |
| `description`           | 10–2,000 trimmed characters                                     |
| `locationText`          | 1–255 trimmed characters when supplied                          |
| `reason`, `note`        | 1–1,000 trimmed characters                                      |
| `latitude`, `longitude` | Finite decimal values within −90..90 and −180..180 respectively |

The auth owner must choose and document password policy, CSRF token delivery
and binding, cookie expiration, and whether registration signs the citizen in.
The incident and portal owners must agree on role-specific detail fields and
the exact error response for a nonexistent responder before those endpoints
are implemented. Update the shared types and Swagger together after approval.
