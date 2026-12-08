# Architecture

CommunityShield uses a modular monolith: one Next.js App Router frontend, one
NestJS REST API, and PostgreSQL. This is the smallest architecture that gives
the five-person team clear boundaries and an integrated four-week workflow.

```mermaid
flowchart LR
  Browser -->|same-origin HTTPS| ALB[Application Load Balancer]
  ALB --> Proxy[EC2 reverse proxy]
  Proxy --> Web[Next.js]
  Proxy --> API[NestJS /api/v1]
  API --> RDS[(Private RDS PostgreSQL)]
  API --> S3[Private S3 photos]
  API --> SNS[SNS test email]
  EC2 --> CW[CloudWatch]
  ECR[Private ECR] --> EC2
  GitHub[GitHub Actions OIDC] --> AWS[AWS deployment role]
```

The VPC spans two availability zones. The ALB and one application EC2 instance
use public subnets; two private database subnets form the RDS subnet group. EC2
accepts application traffic only from the ALB security group and has no public
SSH. RDS is not public and accepts PostgreSQL only from the application security
group. S3, SNS, ECR, CloudWatch, IAM, and secret storage are regional managed
services, not resources inside a VPC subnet.

Locally, Docker Compose provides PostgreSQL and optionally both applications.
The browser always requests `/api/v1`; a Next.js server route proxies that path
using the runtime-only `API_INTERNAL_URL`, while the deployment reverse proxy
routes it directly in AWS. Internal container names are never compiled into
browser code.

## Boundaries

- `apps/web` owns presentation and one typed API client. Client route guards are
  convenience only.
- `apps/api` owns authentication, authorization, validation, transitions, and
  persistence invariants through Nest modules.
- `packages/contracts` owns framework-independent wire types; it never owns ORM entities.
- PostgreSQL stores attachment metadata and object keys, not photo bytes.
- Notifications happen after committed state changes and cannot roll back incidents.

One EC2 instance and single-AZ RDS deliberately favor demo cost over high
availability. Avoid NAT gateways, autoscaling, and additional managed services
unless approved. See [decisions/0001-foundation.md](decisions/0001-foundation.md).
