# ADR 0001: Foundation architecture and scope

Status: proposed, pending team confirmation

## Decision

Use npm workspaces with one Next.js application, one NestJS application, shared
plain TypeScript contracts, PostgreSQL/TypeORM migrations, Docker Compose, and
review-gated Terraform modules for the AWS architecture in `docs/AGENTS.md`.
Use same-origin `/api/v1` routing and exact dependency versions. Node 24 LTS is
the scaffold baseline; TypeScript stays on 5.9 rather than newly released 7.x
until framework support is confirmed.

The production web build uses Next's supported webpack mode. Turbopack's CSS
worker requires an internal listener that is denied by the managed development
environment; webpack produces the same application output without that constraint.
Next uses the TypeScript compiler API because detached child-process output is
also unavailable in this environment.

The canonical standard was supplied at `docs/AGENTS.md`, although the requested
layout names it at repository root. A short root `AGENTS.md` now points to the
unchanged canonical file so tools discover it without duplicating two standards.

## Consequences

The five developers can work against stable module and API boundaries without
microservice overhead. One EC2 and single-AZ RDS are cost-conscious but not
highly available. ALB, RDS, public IPv4, ECR, CloudWatch, and data transfer can
incur cost; no resources exist until explicit authorization. Exact dates,
budget/account, region, domain/certificate, GitHub handles, and notification test
address remain blockers for deployment, not local development.
