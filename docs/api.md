# API contract

Base path: `/api/v1`. JSON uses camelCase, UUID identifiers, and UTC ISO-8601
timestamps. DTOs reject unknown fields. Pagination returns
`{ items, total, page, pageSize }`, defaults to 20, and caps at 100.

Errors use `{ statusCode, code, message, requestId }`. Expected status codes are
201 create, 400 validation, 401 unauthenticated, 403 forbidden, 404 absent or
inaccessible resources, and 409 invalid transitions/concurrency conflicts.

| Method and path                                | Access and purpose                       | Owner      |
| ---------------------------------------------- | ---------------------------------------- | ---------- |
| `GET /health`                                  | Public, non-sensitive liveness           | Foundation |
| `POST /auth/register`                          | Public; always creates CITIZEN           | Lythong    |
| `POST /auth/login`                             | Public authentication                    | Lythong    |
| `POST /auth/logout`                            | Authenticated; clear cookie              | Lythong    |
| `GET /auth/me`                                 | Current authenticated user               | Lythong    |
| `POST /incidents`                              | Citizen creates own report               | Odom       |
| `GET /incidents`                               | Authenticated, role-scoped and paginated | Odom       |
| `GET /incidents/:id`                           | Owner/admin/assigned responder           | Odom       |
| `POST /incidents/:id/verify`                   | Admin                                    | Odom       |
| `POST /incidents/:id/reject`                   | Admin; reason required                   | Odom       |
| `GET /users/responders`                        | Admin; minimal directory                 | Lythong    |
| `POST /incidents/:id/assign`                   | Admin; responderId                       | Odom       |
| `POST /incidents/:id/start`                    | Assigned responder                       | Odom       |
| `POST /incidents/:id/resolve`                  | Assigned responder; note required        | Odom       |
| `POST /incidents/:id/attachments`              | Citizen owner; validated JPEG/PNG        | Leangei    |
| `GET /incidents/:id/attachments/:attachmentId` | Authorized; short-lived signed URL       | Leangei    |
| `GET /statistics/summary`                      | Admin; basic counts                      | Odom       |

Swagger is served locally at `/api/docs`; it is not the versioned API prefix.
Contract changes require review from PANG Lythong and affected owners. The
foundation implements only health.
