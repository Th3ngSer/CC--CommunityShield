# AGENTS.md — CommunityShield Engineering Standard

Status: proposed team baseline, v1.0 | Owner: PANG Lythong | Delivery: 4 weeks, 5 members, approximately 200 person-hours.

## 1. Mission and instructions to the coding agent

You are a senior full-stack and AWS engineering assistant working with a five-person student team. Build the foundation of CommunityShield, a cloud-based emergency and disaster management system initially focused on flood incidents in Cambodia. The system centralizes citizen reports, administrator verification, responder assignments and progress tracking. It is an academic prototype, not an official emergency dispatch service. Use synthetic data; do not imply that submitting a report dispatches real help.

Treat this document as the repository-wide engineering contract. Read it before changing code. Inspect the existing repository first; preserve working code and conventions unless they conflict with an agreed decision. If starting from an empty repository, scaffold the structure in section 5. Do not implement every business feature in one pass: leave clearly labeled task-owned extension points. Do not create fake working integrations or claim deployment/tests passed when they have not. Explain deviations and blockers. Ask the lead before changing major architecture, adding paid services, changing public API contracts or deploying shared infrastructure. Never run Terraform apply/destroy or publish an external service without explicit authorization.

## 2. Product scope and why

Three user roles share one application:

- CITIZEN: register/login, report an incident with description/category/location and optional photo, see own reports and statuses.
- ADMIN: review all reports, verify/reject, assign a responder, see incident map and basic counts.
- RESPONDER: see assigned incidents, update progress and record resolution.

Required end-to-end flow: citizen submits -> admin verifies -> admin assigns -> responder starts -> responder resolves -> citizen sees update. Send demo email notifications through SNS to confirmed test subscribers for selected events; do not send private report details in email. Maps use Leaflet/OpenStreetMap with attribution and configurable tile provider; manual location entry is required if geolocation fails. Keep the UI responsive, keyboard accessible and clear on mobile. Do not require a photo to report an emergency.

Out of scope: AI/ML, IoT sensors, native mobile apps, SMS, WebSockets, microservices, Kubernetes, advanced forecasting, production-grade disaster response guarantees. Do not add these until the required workflow passes. The project emphasizes AWS learning, reproducible infrastructure, and clear ownership over feature count.

## 3. Architecture and rationale

Use a modular monolith: one Next.js App Router frontend, one NestJS REST API, PostgreSQL with TypeORM migrations, Docker Compose for local development and one EC2 application host. This is easier to integrate in four weeks than separate portals, microservices or multiple frameworks. Use TypeScript strict mode, Tailwind CSS, npm workspaces and one committed package lock. Choose mutually compatible stable versions at scaffold time, pin them and document Node LTS and tool versions. Do not mix package managers.

```mermaid
flowchart LR
  U[Citizens / Admins / Responders] -->|HTTPS| ALB[Application Load Balancer]
  subgraph AWS[AWS Region]
    subgraph VPC[VPC across two AZs]
      subgraph PUB[Public subnets A and B]
        ALB -->|HTTP restricted by SG| EC2[EC2: Docker Compose + reverse proxy]
        EC2 --- WEB[Next.js]
        EC2 --- API[NestJS]
        WEB --> API
      end
      subgraph DB[Private DB subnets A and B]
        RDS[(RDS PostgreSQL single-AZ)]
      end
      API -->|TCP 5432 / TLS| RDS
    end
    API --> S3[Private S3 photo bucket]
    API --> SNS[SNS test email notifications]
    EC2 --> CW[CloudWatch logs / metrics / alarms]
    EC2 -. instance role .-> IAM[IAM]
    API --> SEC[SSM SecureString or Secrets Manager]
    ECR[Amazon ECR] --> EC2
    STATE[Separate S3 Terraform state bucket]
  end
  GH[GitHub Actions + Terraform] -->|OIDC / approved deployment| AWS
```

Networking: VPC with internet gateway attached to VPC (not a subnet), two public subnets for internet-facing ALB across two AZs, two private database subnets for RDS subnet group. EC2 runs in one public subnet with outbound internet access via public IP and IGW; inbound app traffic only from ALB security group, no public SSH. Use SSM Session Manager for administration. ALB forwards to reverse proxy on EC2; proxy routes `/api/*` to NestJS and other paths to Next.js. Containers communicate over private Docker network; do not publish API/database ports to internet. RDS is not publicly accessible; DB SG allows 5432 only from app SG. Use TLS for public traffic (ACM certificate with validated domain on ALB), and DB TLS with certificate verification. Do not expose a public login endpoint until HTTPS is configured. For an approved budget-constrained alternative, lead may remove ALB and use EC2 reverse proxy with HTTPS and restricted management access; document this decision rather than silently switching. One EC2 and single-AZ RDS are deliberate demo cost choices, not high availability.

S3, SNS, CloudWatch, IAM, ECR and secret storage are AWS managed services outside the VPC subnet boundaries. EC2 uses instance role and AWS SDK default credential chain; never hardcode AWS keys. S3 stores photos; RDS stores object keys and metadata, not photo bytes. SNS handles demo notifications; failures do not undo a committed incident. CloudWatch captures application logs, basic metrics and alarms. ECR provides a private image registry for repeatable CI/CD. Terraform creates infrastructure, Docker packages applications, GitHub Actions tests/builds/deploys them. Avoid NAT gateways, autoscaling and extra services unless explicitly approved. AWS region is configurable; suggest ap-southeast-1 pending budget and service access. Do not assume free-tier eligibility.

## 4. Team ownership and milestones

| Owner           | Application responsibility                                           | Terraform responsibility                                               |
| --------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| PANG Lythong    | Lead, architecture, auth/RBAC, integration, CI/CD                    | networking, compute, iam, registry, state bootstrap, integration roots |
| SOPHAT Odom     | ERD, incidents, assignments, statistics, migrations, API integration | database                                                               |
| GUOV Houysang   | Admin portal, maps, QA, Postman                                      | monitoring                                                             |
| MENG Leangei    | Citizen portal, location, photo upload                               | storage                                                                |
| NETH Tithyarita | Figma/design system, responder portal, notification integration      | notifications                                                          |

Week 1: kickoff, architecture, ERD/API contracts, wireframes, repository scaffold, Terraform interfaces. Week 2: core feature development and individual module tests. Week 3: integrated local workflow, shared AWS deployment and cloud verification. Week 4: QA, security review, documentation, presentation and cleanup. One official meeting per week (kickoff, progress, integration, final review); communicate blockers immediately. Estimate 10 hours/member/week inclusive of meetings. Do not assign new large features in week 4. Work in parallel against documented contracts and mock data, then integrate.

## 5. Repository layout (create only meaningful files)

```text
communityshield/
├── AGENTS.md
├── README.md
├── package.json                  # npm workspaces
├── package-lock.json
├── .editorconfig
├── .gitignore
├── .env.example                  # local Compose configuration, no secrets
├── compose.yaml                  # web, api, postgres; local only
├── compose.deploy.yaml           # web, api, proxy; RDS external
├── apps/
│   ├── web/
│   │   ├── Dockerfile
│   │   ├── .env.example
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── (public)/      # landing, login, register
│   │   │   │   ├── citizen/       # Leangei
│   │   │   │   ├── admin/         # Houysang
│   │   │   │   └── responder/     # Tithyarita
│   │   │   ├── admin-portal/      # api, components, hooks, lib, types, views
│   │   │   ├── citizen-portal/    # same layout
│   │   │   ├── responder-portal/  # same layout
│   │   │   ├── auth/              # login and registration
│   │   │   └── shared/            # components/ui, lib/api (single typed API client)
│   │   └── tests/
│   └── api/
│       ├── Dockerfile
│       ├── .env.example
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   ├── config/
│       │   ├── common/           # guards, filters, decorators
│       │   ├── database/         # data source, migrations, seeds
│       │   └── modules/
│       │       ├── auth/
│       │       ├── users/
│       │       ├── incidents/
│       │       ├── assignments/
│       │       ├── uploads/
│       │       ├── notifications/
│       │       ├── statistics/
│       │       └── health/
│       └── test/
├── packages/contracts/           # shared plain TS API types, no ORM entities
├── infrastructure/
│   ├── bootstrap/                # state bucket, separate lifecycle
│   ├── modules/
│   │   ├── networking/
│   │   ├── compute/
│   │   ├── iam/
│   │   ├── registry/
│   │   ├── database/
│   │   ├── storage/
│   │   ├── monitoring/
│   │   └── notifications/
│   ├── examples/                 # small independently testable roots
│   └── environments/
│       ├── sandbox/              # personal, isolated state
│       ├── dev/                  # shared integration
│       └── demo/                 # final environment, deploy only if needed
├── deploy/proxy/                 # reverse proxy config
├── docs/
│   ├── architecture.md
│   ├── requirements.md
│   ├── api.md
│   ├── database.md
│   ├── setup.md
│   ├── deployment.md
│   ├── testing.md
│   ├── decisions/
│   └── assignments/
└── .github/
    ├── CODEOWNERS                 # add real GitHub handles only when supplied
    ├── pull_request_template.md
    └── workflows/
        ├── ci.yml
        ├── terraform-check.yml
        └── deploy.yml
```

Do not generate unused layers or empty files merely to fill the tree. Use feature-local README or TODO with issue IDs for unimplemented modules. Never invent GitHub handles. Keep one root lockfile; Docker builds use workspace-aware root context. Ensure Next.js dev rewrites or local proxy use same-origin `/api/v1` without leaking internal hostnames; runtime proxy handles cloud routing. Standard local ports: web 3000, API 3001, PostgreSQL 5432 (bind DB to localhost only if host access needed). Use service DNS within Docker. Avoid environment-specific URLs compiled into the browser bundle.

## 6. Application contracts

Proposed initial data model (Odom and Lythong approve ERD before feature implementation):

- User: UUID, unique normalized email, passwordHash (never returned), displayName, role, timestamps.
- Incident: UUID, reporterId, category (FLOOD initially, extensible), description, latitude/longitude or locationText, status, timestamps.
- Attachment: UUID, incidentId, objectKey, contentType, size, timestamps.
- Assignment: UUID, incidentId, responderId, assignedBy, assignedAt, completedAt; at most one active assignment per incident for MVP.
- StatusHistory: UUID, incidentId, previousStatus, newStatus, changedBy, note, timestamp.

Status transitions (enforce in API, not only UI): SUBMITTED -> VERIFIED or REJECTED (admin); VERIFIED -> ASSIGNED (admin); ASSIGNED -> IN_PROGRESS (assigned responder); IN_PROGRESS -> RESOLVED (assigned responder, resolution note required). Terminal states REJECTED/RESOLVED. No arbitrary status patch or reassignment in MVP. Use transactions for assignment and status history, enforce concurrency via row locking or conditional updates, and return 409 on invalid transition. Status changes and notifications are separate; log notification failures for review.

API prefix `/api/v1`; public health checks `/api/v1/health` (no sensitive info). Use Swagger/OpenAPI; contract changes require review from affected owners. Proposed endpoints:

| Method and path (relative to prefix)         | Access / purpose                                  |
| -------------------------------------------- | ------------------------------------------------- |
| POST /auth/register                          | Public; always creates CITIZEN                    |
| POST /auth/login                             | Public; authenticate                              |
| POST /auth/logout                            | Authenticated; clear session cookie               |
| GET /auth/me                                 | Authenticated; current user                       |
| POST /incidents                              | Citizen; create own report                        |
| GET /incidents                               | Authenticated; scoped by role; pagination/filters |
| GET /incidents/:id                           | Owner/admin/assigned responder                    |
| POST /incidents/:id/verify                   | Admin                                             |
| POST /incidents/:id/reject                   | Admin; reason required                            |
| GET /users/responders                        | Admin; minimal responder directory                |
| POST /incidents/:id/assign                   | Admin; responderId                                |
| POST /incidents/:id/start                    | Assigned responder                                |
| POST /incidents/:id/resolve                  | Assigned responder; resolution note               |
| POST /incidents/:id/attachments              | Citizen owner; validated photo upload             |
| GET /incidents/:id/attachments/:attachmentId | Authorized role; short-lived signed URL           |
| GET /statistics/summary                      | Admin; basic counts by status                     |

Use DTOs with class-validator and global ValidationPipe (whitelist, forbidNonWhitelisted, transform). Validate coordinates, string lengths, UUIDs, file content and size. Use UTC ISO-8601 timestamps, camelCase JSON, UUID identifiers, and pagination `{items, total, page, pageSize}` with default 20/max 100. Errors use consistent `{statusCode, code, message, requestId}`; no stack traces or secrets. Use HTTP 201 for create, 400 validation, 401 unauthenticated, 403 forbidden, 404 missing/inaccessible objects as appropriate, 409 conflicts. Never return password hashes. Avoid N+1 queries. Use TypeORM migrations; `synchronize: false` everywhere. Seed admin/responder only with explicitly provided test credentials; no default public admin password. Prefer synthetic Cambodia locations for tests.

## 7. Coding conventions and security

- TypeScript strict; avoid `any` and unvalidated casts. Use ESLint/Prettier. Files kebab-case, components/classes PascalCase, variables/functions camelCase, DB columns snake_case. Prefer readable code and small functions, not speculative abstractions.
- NestJS modules own controllers, services, DTOs and entities as needed. Controllers handle HTTP; services enforce business rules; repositories handle persistence. No cross-module direct database writes that bypass invariants.
- Next.js server components by default, client components for interactivity/maps. Use shared components and one fetch wrapper; show loading, empty, success and error states. Do not duplicate auth or status logic across portals. Frontend route guards are UX only; API always authorizes resource ownership and role.
- JWT access token in HttpOnly cookie, Secure in deployed HTTPS, SameSite=Lax; short expiration and re-login when expired (no refresh-token system required). Same-origin API; protect unsafe methods against CSRF with validated Origin and a CSRF token. Hash passwords using Argon2id or bcrypt with suitable cost. Rate-limit auth, report creation and uploads. No self-assigned privileged roles. Logout clears cookie; short-lived JWT remains valid until expiry if stolen (document limitation).
- Photos: private bucket, public access blocked, encryption enabled, object keys generated by server; restrict size (suggest 5 MB), verify JPEG/PNG content, strip sensitive metadata where feasible, reject unsupported formats. MVP uploads through API, with authorization and short-lived presigned GET URLs. Never expose bucket publicly or log signed URLs. Local storage adapter may use ignored local disk for development; AWS uses S3 adapter. Do not accept arbitrary user-supplied object keys.
- Configuration validation at startup; `.env.example` documents keys with placeholders. Local secrets stay untracked. Cloud secrets fetched at deployment/runtime from approved secret storage; avoid secrets in user data, image layers, Terraform outputs, CI logs and plans. Terraform state can contain sensitive values even when marked sensitive. Do not put report descriptions, precise locations, passwords or tokens in logs. Use structured logs and request IDs. Use synthetic data for public demos.
- Dependencies require a clear reason. Do not add UI kits, state managers or architectural frameworks unnecessarily. Use existing design tokens and Figma design. All comments and documentation in English; optional Khmer UI later.

## 8. Terraform collaboration standard

Use Terraform >=1.11 with a pinned compatible version and constrained AWS provider; commit `.terraform.lock.hcl` for each root. Modules contain `main.tf`, `variables.tf`, `outputs.tf`, `versions.tf` as needed, and README with inputs, outputs, costs, dependencies, example usage and cleanup. Provider configuration belongs in roots; modules declare requirements and receive inputs, not credentials. Naming prefix `communityshield-${environment}`; use account/region/random suffix for globally unique names. Tag Project, Environment, Owner, ManagedBy=Terraform. Variables typed and validated, outputs minimal; no secrets as outputs.

Module interfaces (agree early, do not hardcode IDs):

| Module        | Key inputs                                                                        | Key outputs                                                                      |
| ------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| networking    | name, VPC CIDR, AZs, subnet CIDRs                                                 | vpc_id, public_subnet_ids, private_db_subnet_ids, alb_sg_id, app_sg_id, db_sg_id |
| database      | private_db_subnet_ids, db_sg_id, instance class                                   | endpoint, port, db_name, secret ARN                                              |
| storage       | name, retention settings                                                          | bucket_name, bucket_arn                                                          |
| notifications | topic name, optional test email                                                   | topic_arn                                                                        |
| monitoring    | name, retention, optional instance ID/alarm topic                                 | log_group_name, alarm identifiers                                                |
| registry      | repository names                                                                  | web/api repository URLs and ARNs                                                 |
| iam           | bucket/topic/secret/log/registry ARNs                                             | instance_profile_name, deployment_role_arn                                       |
| compute       | network outputs, profile name, AMI/instance type, certificate ARN, log group name | instance_id, ALB DNS, target group ARN                                           |

Avoid dependency cycles: create log group before compute; put instance-dependent alarms in a separate root resource or module invocation after compute. Scope IAM to resource ARNs and required actions. Use RDS managed master credentials where supported, then create a least-privileged app DB user via an approved bootstrap procedure. Do not use master credentials for routine application traffic. Store application credentials separately. Use encrypted storage, backups, deletion safeguards as appropriate; document demo cleanup and data loss consequences. S3 lifecycle and CloudWatch retention configurable (e.g. 7–14 days for disposable test logs). Enable IMDSv2 on EC2.

State: bootstrap private encrypted/versioned S3 state bucket separately; never destroy it with the application stack. Shared dev/demo have distinct S3 backend keys and native locking (`use_lockfile = true`); access only authorized roles. Personal sandboxes use separate local state or separate remote bucket/key and their own account/profile. Never share passwords or access keys; share code. Verify AWS account/region before plans. Do not use a shared state against different AWS accounts. Ignore `.terraform/`, `*.tfstate*`, plan files, crash logs, real `.tfvars` and backend configs; commit sanitized examples and lock files. Do not put state in the photo bucket. Use `terraform fmt -check -recursive`, `init -backend=false` and `validate` for validation; run a real plan only with authorized credentials. Plan and apply in the same reviewed environment; no auto-apply on PRs. Budget alerts are not spending caps. Test only assigned services, destroy disposable resources after review, check lingering costs (snapshots, volumes, public IPv4, load balancers, logs, ECR images). Never destroy shared resources without lead approval.

## 9. CI/CD and local development

Root scripts must expose working equivalents of `npm run dev`, `lint`, `format:check`, `typecheck`, `test`, `build`, and `db:migrate`; document exact commands. Use `npm ci` in CI, not arbitrary dependency upgrades. Document clean setup: clone, install pinned tools, copy example env files, start local DB, migrate, seed optional fixtures, start web/API; alternatively run full local Compose. Add `/health` smoke test through API prefix and document expected response. Docker images use multi-stage builds, non-root runtime where practical, pinned base versions, health checks, no embedded secrets. Deployment Compose uses ECR image tags tied to commit SHA, RDS external, proxy routes and CloudWatch logging. Use AWS SSM for approved deployment commands; no public SSH. Configure instance permissions to pull images and fetch only required secrets. Run migrations once before switching app versions; document backup/rollback limitations. Never automatically roll back destructive schema migrations.

PR CI: install, lint, typecheck, unit tests, builds, relevant integration tests, Terraform format/validate. Deployment workflow: manual/approved environment, GitHub OIDC temporary credentials scoped to repo/ref/environment; build/push immutable image tags, approved Terraform plan/apply separately, deploy through SSM, check health and smoke test, record commit/image tags. No long-lived AWS access keys. If AWS settings or secrets are absent, workflow must fail clearly or remain explicitly disabled, not pretend to deploy. Pin actions to reviewed versions or commit SHAs. Set minimal workflow permissions. Use GitHub environment protections where available; otherwise document manual approval process.

## 10. Git, testing and definition of done

Protect both `develop` and `main` with lead-only merges; teammates branch from `develop` and open PRs to `develop`, and only the team lead merges from `develop` to `main`. Use `feat/<issue>-description`, `fix/...`, `infra/...`, `docs/...`; conventional commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`). PR includes issue, scope, tests, screenshots if UI, Terraform plan summary if applicable (redacted), risks and dependencies. At least one teammate reviews; lead reviews cross-cutting contracts, security and shared infra. Use GitHub Issues/Projects: To Do -> In Progress -> In Review -> Done. Do not overwrite another member's work; coordinate shared files.

Tests: unit test status transitions, guards and service rules; API integration test with disposable PostgreSQL; UI smoke test and manual mobile/accessibility check. QA verifies positive end-to-end flow plus unauthorized access, citizen isolation, responder isolation, invalid transitions, invalid coordinates, missing optional photo, rejected upload and notification failure. Verify RDS private access, S3 private access, SNS confirmed test subscription, CloudWatch logs and alarm evidence, and reproducible Terraform plan. Never use real personal emergency data in tests.

Done means code is reviewed and merged, relevant checks pass, API/infra docs updated, no credentials committed, acceptance criteria demonstrated and integration verified. Each member provides PR link, screenshots or test evidence, AWS module README and short demonstration. Weekly reports: completed tasks, progress, blockers, next tasks, hours and evidence. No claims of production readiness or real emergency response coverage.

## 11. First agent execution: scaffold only

1. Inspect repository and existing files. Produce a brief plan and identify conflicting choices. If empty, initialize npm workspace and scaffold Next.js App Router + NestJS with compatible pinned versions. Do not overwrite AGENTS.md.
2. Create root scripts, lint/format/typecheck config, env examples, Dockerfiles, local Compose with PostgreSQL, deployment Compose/proxy templates and `.gitignore`.
3. Implement minimal API health route and web landing/health integration; create placeholder route groups for three portals and documented feature module boundaries. No mock login presented as real auth. Mark unfinished functions explicitly. Add basic health tests.
4. Create shared contract definitions for role/status and API response shapes, draft ERD and API spec consistent with this document. Do not independently implement business modules assigned to teammates.
5. Scaffold Terraform module contracts, examples and environment roots; use valid typed variables and outputs only for actual resources. Do not invent fake outputs; incomplete modules are documented and excluded from deployable roots until implemented. Bootstrap instructions and sample backend config only; do not provision AWS resources.
6. Add CI validation workflows, deployment template clearly gated on missing credentials/domain/config, PR template, task ownership docs and four-week milestones. Document exact setup and checks.
7. Run available lint/typecheck/test/build and Terraform validation on completed configurations. If dependencies, network, tools or credentials are unavailable, report exactly what was skipped and why. Do not claim a check passed unless it ran. Ensure clean local startup is documented and tested if possible.
8. Return a summary: created/modified files, architecture decisions, commands to start, checks and results, remaining blockers, and next tasks for each owner. Stop after the foundation; wait for explicit feature assignments.

Scaffold acceptance: a new teammate can clone and follow README to run the local starter; health endpoint responds; three portal routes exist; contracts and ownership are documented; checks are runnable; no paid cloud resources are created; unfinished business features are clearly identified. Do not create unnecessary complexity.

## 12. Decisions pending team confirmation

Actual dates, lecturer requirements, AWS account permissions/budget, region, domain/ACM certificate, GitHub handles, exact compatible software versions, and notification test address. Proposed additions to original architecture: ECR, SSM/secret storage, same-origin reverse proxy and state bootstrap. They support secure/reproducible deployment; review costs and permissions before adopting. The earlier conceptual diagram showed one public/private subnet and regional services inside the VPC; this document corrects those boundaries and two-AZ subnet requirements. ALB and single EC2 remain a demo baseline, not a fault-tolerant design. Changes require a short architecture decision record in `docs/decisions/` and lead approval.

References for infrastructure decisions:

- https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_VPC.WorkingWithRDSInstanceinaVPC.html
- https://docs.aws.amazon.com/vpc/latest/userguide/vpc-example-web-database-servers.html
- https://developer.hashicorp.com/terraform/language/backend/s3
- https://docs.aws.amazon.com/prescriptive-guidance/latest/terraform-aws-provider-best-practices/backend.html
