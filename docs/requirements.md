# Product requirements and four-week scope

CommunityShield is an academic flood-incident coordination prototype for
Cambodia. It is not an official emergency dispatch service and must use only
synthetic demonstration data.

## Users and required flow

- Citizens register, sign in, submit a description/category/location with an
  optional photo, and view their own reports.
- Administrators review reports, verify or reject them, assign a responder, and
  view map pins and basic status counts.
- Responders view only assigned incidents, start work, and resolve an incident
  with a note.

The MVP flow is: submit → verify → assign → start → resolve → citizen sees the
update. Selected events may send a non-sensitive SNS email to confirmed test
subscribers. Manual location entry must work when geolocation fails; photos are
optional.

## Delivery scope

| Week | Outcome                                                                                  |
| ---- | ---------------------------------------------------------------------------------------- |
| 1    | Architecture, ERD/API contracts, wireframes, repository foundation, Terraform interfaces |
| 2    | Owner-led core application and infrastructure modules with tests                         |
| 3    | Integrated local workflow, reviewed shared deployment, feature freeze                    |
| 4    | QA, security review, documentation, presentation, cleanup                                |

Out of scope: AI/ML, IoT, SMS, native apps, WebSockets, microservices,
Kubernetes, forecasting, and production emergency-response guarantees. When
time is constrained, reduce visual polish before security or the core flow.

## Acceptance criteria

- API authorization enforces role, ownership, and valid status transitions.
- PostgreSQL persistence uses reviewed TypeORM migrations with synchronization disabled.
- Uploads are optional, validated, private, and retrievable only by authorized users.
- The responsive interface supports keyboard use and clear loading/error/empty states.
- Local development is reproducible and shared cloud changes require review and approval.
- Tests use synthetic locations and never real personal emergency data.
