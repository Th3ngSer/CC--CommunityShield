# CC--CommunityShield

# CommunityShield

CommunityShield is a four-week academic prototype for coordinating synthetic
flood-incident reports in Cambodia. It is **not an official emergency dispatch
service**, and submitting a report does not dispatch real help.

The [Team 6 proposal](docs/proposal/proposal.md) contains the course architecture
and its read-only Archboard link. The diagram proposes a second application
host for the course milestone; the team must review that change before
infrastructure implementation.

![Architecture diagram](docs/architecture/architecture.svg)

The repository is an npm-workspace modular monolith:

- `apps/web`: Next.js App Router frontend for citizen, admin, and responder portals
- `apps/api`: NestJS REST API under `/api/v1`
- `packages/contracts`: framework-independent API types shared by both apps
- `infrastructure`: reusable Terraform contracts and gated environment roots
- `deploy/proxy`: same-origin reverse-proxy configuration for deployment

## Prerequisites

- Node.js 24.15.0 LTS; npm 12.2.3 recommended (11.12.1+ supported)
- Docker Engine 29+ with Docker Compose v5+
- Terraform 1.11+ only when validating infrastructure locally

## Quick start

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
npm ci
docker compose up -d postgres
npm run db:migrate
npm run dev
```

Open <http://localhost:3000>. The API health endpoint is
<http://localhost:3001/api/v1/health>. The frontend checks the same endpoint
through its `/api/v1` rewrite.

To run the whole starter in containers instead:

```bash
cp .env.example .env
docker compose up --build
```

## Validation

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run infra:fmt
npm run infra:validate
```

Terraform validation requires the `terraform` CLI and performs no plan or
apply. See [docs/setup.md](docs/setup.md),
[docs/architecture.md](docs/architecture.md), and
[docs/deployment.md](docs/deployment.md) for details.

## Teammate guide

New contributors can follow [docs/contributing.md](docs/contributing.md) for
first-run commands, task ownership, branch and pull-request steps, and Terraform
collaboration rules. The [Week 1 evidence](docs/evidence/week1-foundation.md)
shows the local checks already observed on one checkout.

## Safety and scope

Use synthetic data only. Never commit credentials, Terraform state, or personal
emergency data. Do not run `terraform apply` or create AWS resources without
explicit lead approval. The feature modules are intentionally extension points
owned by the five team members; this foundation does not pretend those business
features are implemented.
