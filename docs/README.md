# CommunityShield — Team assignment pack

Project: Cloud-Based Emergency and Disaster Management System
Lead: PANG Lythong
Proposed schedule: 4 weeks, 10 hours/member/week, 200 person-hours total.
Stack: Next.js, TypeScript, Tailwind CSS, NestJS, PostgreSQL, TypeORM, Docker, AWS, Terraform, GitHub Actions.

## Shared workflow

- Week 1: Agree architecture, ERD, API contracts, core wireframes and Terraform module interfaces; start foundations.
- Week 2: Implement core workflows and cloud modules in parallel; use mock APIs where needed.
- Week 3: Integrate all portals and Terraform modules; deploy shared AWS environment and freeze features.
- Week 4: End-to-end testing, security checks, fixes, documentation and demonstration.

Each member owns a feature branch, submits reviewed pull requests, tests their module, documents prerequisites/inputs/outputs, and provides a short demonstration. Use mock API data until contracts are implemented. Report completed work, next tasks and blockers weekly.

## Cloud rules

Use individual AWS identities and isolated sandbox state. Share code, not credentials or state files. Shared deployment uses encrypted/versioned remote state and locking. Only authorized reviewers apply shared infrastructure. Set budget alerts; these are not hard spending limits. Destroy unused sandbox resources. Do not use real sensitive citizen data. Keep S3 private, RDS private, IAM least privilege, and protect secrets outside Git. Do not expose personal incident data in logs or notifications.

## Definition of done

Reviewed PR; working implementation; tests and evidence; README with setup and usage; Terraform fmt/validate/plan for assigned module; successful sandbox test and cleanup or documented approved retained resources; no secrets; integrated acceptance test.

## Final demonstration

Citizen creates a flood report with location/photo; administrator verifies and assigns; responder updates status; citizen sees resolution; notification is demonstrated; team shows AWS infrastructure and CloudWatch logs. Use synthetic data. Academic prototype only, not a live emergency service.

Schedule and workload are planning estimates; actual deadline, account permissions and AWS budget require team approval. AI, IoT, SMS, advanced real-time features, elaborate analytics and polished high-fidelity prototypes are out of the four-week MVP. Keep dashboard counts, map pins, one optional photo, and a confirmed SNS email subscription. Use a single shared frontend and backend. If schedule slips, simplify visual polish before cutting security or the core workflow. Final deadline and budget remain unconfirmed.
