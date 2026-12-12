# ADR 0001: Foundation architecture

**Status:** Proposed team baseline; final team approval pending

**Date:** 2026-12-12
**Owners:** PANG Lythong and the CommunityShield team

## Context

CommunityShield is a four-week academic prototype for coordinating synthetic
flood reports in Cambodia. Five team members need to build and integrate a
citizen, administrator, and responder workflow while learning AWS. The system
must be reproducible locally and must not imply that it dispatches real help.
The budget, AWS account permissions, domain, and certificate are not yet
confirmed.

## Decision

- Use one Next.js App Router frontend in `apps/web`, one NestJS REST API in
  `apps/api`, and PostgreSQL with TypeORM migrations. Keep API authorization,
  status transitions, and persistence rules in the API. Keep shared wire types
  in `packages/contracts`, separate from ORM entities.
- Use npm workspaces with one root lockfile. Use Docker Compose for local
  PostgreSQL and optional application containers. The browser calls the
  same-origin `/api/v1` path; a Next.js server route proxies local requests,
  and the deployment reverse proxy routes them on AWS.
- Use the documented AWS baseline after explicit approval: an internet-facing
  ALB, one EC2 application host running Docker Compose and a reverse proxy,
  and a private single-AZ RDS PostgreSQL instance in a VPC spanning two
  availability zones. Keep RDS private, restrict EC2 application traffic to
  the ALB security group, and use SSM instead of public SSH.
- Store photos in private S3, send limited demo notifications through SNS, and
  use ECR, CloudWatch, IAM roles, and approved secret storage for deployment.
  Use Terraform for infrastructure and GitHub Actions with OIDC for CI and
  approved deployment. Do not provision shared infrastructure or enable a
  public login before the required approvals and HTTPS configuration.

## Rationale and consequences

One web app and one API give the team clear ownership boundaries while keeping
the required workflow straightforward to integrate. Local Compose and a single
lockfile let teammates reproduce the starter without an AWS account.

One EC2 instance and single-AZ RDS reduce demo cost and operational work, but
they are single points of failure. The architecture does not promise high
availability or production emergency-response reliability. AWS resources can
incur charges; no cloud deployment follows from this decision alone.

The foundation currently implements the landing page, portal shells, API
health route, contracts, and validation/deployment templates. Authentication,
incident persistence, uploads, notifications, and deployable Terraform modules
remain assigned feature work. TypeORM `synchronize` stays disabled; the draft
ERD requires SOPHAT Odom and PANG Lythong's approval before entities or
migrations are implemented.

## Open decisions

- Confirm the AWS account, budget, region, domain, and ACM certificate before
  reviewing a deployment plan.
- Confirm the ERD and any API contract changes with the affected owners.
- Record a separate decision with lead approval if the team changes the cloud
  architecture, including any budget-driven replacement for the ALB.

See [architecture](../architecture.md), [database draft](../database.md),
[API contract](../api.md), and the [engineering standard](../AGENTS.md).
