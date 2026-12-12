# Database design draft

**Status:** Review draft for SOPHAT Odom and PANG Lythong. Do not create entities
or migrations until they approve it. This describes the MVP data model, not an
existing database. TypeORM `synchronize` stays disabled in every environment.

## Entity relationship diagram

```mermaid
erDiagram
  USER ||--o{ INCIDENT : reports
  USER ||--o{ ASSIGNMENT : responds_to
  USER ||--o{ ASSIGNMENT : assigns
  USER ||--o{ STATUS_HISTORY : changes
  INCIDENT ||--o{ ATTACHMENT : contains
  INCIDENT ||--o| ASSIGNMENT : has
  INCIDENT ||--o{ STATUS_HISTORY : records

  USER {
    uuid id PK
    varchar email UK
    varchar password_hash
    varchar display_name
    varchar role
    timestamptz created_at
    timestamptz updated_at
  }
  INCIDENT {
    uuid id PK
    uuid reporter_id FK
    varchar category
    text description
    float8 latitude
    float8 longitude
    varchar location_text
    varchar status
    timestamptz created_at
    timestamptz updated_at
  }
  ATTACHMENT {
    uuid id PK
    uuid incident_id FK
    varchar object_key UK
    varchar content_type
    integer size_bytes
    timestamptz created_at
  }
  ASSIGNMENT {
    uuid id PK
    uuid incident_id FK,UK
    uuid responder_id FK
    uuid assigned_by FK
    timestamptz assigned_at
    timestamptz completed_at
  }
  STATUS_HISTORY {
    uuid id PK
    uuid incident_id FK
    varchar previous_status
    varchar new_status
    uuid changed_by FK
    text note
    timestamptz created_at
  }
```

## Fields and constraints

| Table            | Rule                                                                                                                                                                                                                                                           |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`          | `id` is UUID. Store trimmed, lowercase email with a unique constraint. `password_hash` is never returned by the API. `role` is `CITIZEN`, `ADMIN`, or `RESPONDER`; public registration always sets `CITIZEN`.                                                  |
| `incidents`      | `reporter_id` references `users.id`. `category` is `FLOOD` for MVP. `status` starts as `SUBMITTED`. Require either a nonempty `location_text` or both coordinates. Coordinates must be paired; latitude is −90 to 90 and longitude is −180 to 180.             |
| `attachments`    | `incident_id` references `incidents.id`. Store a server-generated, unique private object key, MIME type, and byte size; never store photo bytes or a public URL in PostgreSQL.                                                                                 |
| `assignments`    | `incident_id` is unique: an incident receives at most one assignment in the MVP, with no reassignment. `responder_id` and `assigned_by` reference users with the required roles, enforced in the service transaction. `completed_at` is null until resolution. |
| `status_history` | Keep one row for creation and every transition. `previous_status` is null on creation; `new_status`, actor, and timestamp are required. A rejection reason or resolution note is stored in `note`.                                                             |

Use snake_case database names, UTC `timestamptz`, PostgreSQL `double precision`
for coordinates, foreign keys, and migrations.
Prefer restrictive deletes so reports and their audit history cannot disappear
through an accidental user deletion. Create indexes for `incidents(reporter_id,
created_at)`, `incidents(status, created_at)`, `assignments(responder_id,
assigned_at)`, and `status_history(incident_id, created_at)`. Confirm query
patterns with the API owner before adding further indexes.

## State and transaction rules

```text
SUBMITTED -> VERIFIED -> ASSIGNED -> IN_PROGRESS -> RESOLVED
         \-> REJECTED
```

Only an admin verifies, rejects, or assigns. Only the assigned responder starts
or resolves. A rejection needs a reason; resolution needs a note. `REJECTED`
and `RESOLVED` are terminal. Assignment and status-history changes must commit
in the same transaction as the incident status change. Use a row lock or
conditional update so concurrent actions cannot both succeed; return HTTP 409
for invalid or competing transitions. Send notifications after commit so a
notification failure cannot undo a report.

## Review decisions before migration work

- Confirm the exact field lengths and whether `location_text` alone is
  acceptable for every report; the API draft proposes validation limits.
- Confirm whether the incident detail response needs assignment and history
  information for each role before exposing those fields.
- Confirm retention/deletion policy for synthetic demo data and private photo
  objects. No real emergency or personal data belongs in test fixtures.
- Create privileged demo users only from explicitly supplied test credentials;
  never ship a default public admin password.
