# Week 1 foundation verification

For the later LYT-02 networking module check, see [LYT-02 networking validation](lyt-02-networking-validation.md). The results below remain the historical foundation check recorded on 2026-12-12.

For a fresh teammate checkout, start with the [contributor guide](../contributing.md).
The results below were observed on one local checkout.

**Recorded:** 2026-12-12 (Asia/Phnom_Penh)

**Scope:** Local starter and review drafts only. No AWS resources were created.

## Environment

- Node.js 24.15.0; npm 12.2.3
- Docker client 29.10.1; Docker Engine 29.2.1; Compose v5.0.2
- Local PostgreSQL is exposed only on `127.0.0.1:55432` in this checkout.
  `apps/api/.env` supplies the matching host-run database connection.
- Terraform CLI is unavailable in this environment.

## Commands and observed results

| Check                                                      | Result                                                                                                       |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `npm run format:check`                                     | Passed: all matched files use Prettier style.                                                                |
| `npm run lint`                                             | Passed for the API and web workspaces.                                                                       |
| `npm run typecheck`                                        | Passed for contracts, API, and web.                                                                          |
| `npm run build`                                            | Passed; Next.js produced `/`, `/citizen`, `/admin`, `/responder`, and `/api/v1/[...path]`.                   |
| `npm test`                                                 | Passed: one API health test. The web workspace currently has no tests.                                       |
| `docker compose config --quiet`                            | Passed.                                                                                                      |
| `docker compose up -d --build`                             | Passed; web and API images built and all three services started.                                             |
| `docker compose ps`                                        | PostgreSQL, API, and web reported healthy.                                                                   |
| `curl http://127.0.0.1:3001/api/v1/health`                 | Returned `status: "ok"` and `service: "communityshield-api"`.                                                |
| `curl http://127.0.0.1:3000/api/v1/health`                 | Returned the same health shape through the web same-origin proxy.                                            |
| `curl` for `/citizen`, `/admin`, `/responder` on port 3000 | Each returned HTTP 200. These are foundation shells, not working role workflows.                             |
| `npm run db:migrate`                                       | Connected to local PostgreSQL and reported `No migrations are pending`. No application migrations exist yet. |

The checks above show that the starter runs locally. They do not demonstrate
login, incident persistence, photo upload, notification delivery, cloud
infrastructure, or the end-to-end workflow. The API does not connect to the
database during startup yet. There was no browser-based mobile or keyboard QA.

## Review package and remaining gates

- [Architecture decision](../decisions/0001-foundation.md) remains a proposed
  team baseline.
- [ERD draft](../database.md) needs SOPHAT Odom and PANG Lythong's approval
  before entities or migrations are written.
- [API contract draft](../api.md) needs PANG Lythong and affected owners to
  settle the marked response, auth, and validation decisions before business
  endpoints are implemented.
- Terraform format/validation and sandbox evidence require a Terraform CLI and
  implemented modules. No Terraform plan/apply was run.
- A reviewed feature PR and teammate sign-off are still required by the
  repository definition of done. This note is command evidence, not approval.

To repeat the local smoke test, follow [local setup](../setup.md), then run:

```bash
docker compose up -d --build
docker compose ps
curl --fail http://127.0.0.1:3001/api/v1/health
curl --fail http://127.0.0.1:3000/api/v1/health
npm run db:migrate
```

Stop the local stack with `docker compose down` when finished. Do not use
`--volumes` unless local database/upload data is intentionally disposable.
