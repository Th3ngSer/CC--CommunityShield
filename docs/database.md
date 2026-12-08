# Database design draft

SOPHAT Odom and PANG Lythong must approve this draft before entity or migration
implementation. TypeORM `synchronize` remains disabled in every environment.

```mermaid
erDiagram
  USER ||--o{ INCIDENT : reports
  USER ||--o{ ASSIGNMENT : responds
  USER ||--o{ STATUS_HISTORY : changes
  INCIDENT ||--o{ ATTACHMENT : has
  INCIDENT ||--o{ ASSIGNMENT : receives
  INCIDENT ||--o{ STATUS_HISTORY : records
```

- User: UUID, normalized unique email, password hash, display name, role, timestamps.
- Incident: UUID, reporter, FLOOD category, description, coordinates and/or
  location text, status, timestamps.
- Attachment: UUID, incident, generated object key, content type, size, timestamps.
- Assignment: UUID, incident, responder, assigning admin, assigned/completed times.
- StatusHistory: UUID, incident, previous/new status, actor, note, timestamp.

## State machine

```text
SUBMITTED -> VERIFIED -> ASSIGNED -> IN_PROGRESS -> RESOLVED
         \-> REJECTED
```

Only an admin verifies, rejects, and assigns. Only the assigned responder starts
or resolves work; resolution requires a note. `REJECTED` and `RESOLVED` are
terminal. Assignment and history updates use a transaction plus row lock or
conditional update; invalid/concurrent transitions return 409. The MVP permits
at most one active assignment and no reassignment.

Use snake_case columns, migrations, indexes for common filters, and synthetic
fixtures. Password hashes never leave the API. No default public admin password
is permitted.
