# Testing and validation

The recorded Week 1 local startup and health results are in
[Week 1 foundation verification](evidence/week1-foundation.md).

Run from the repository root:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
docker compose config
AWS_REGION=ap-southeast-1 CLOUDWATCH_LOG_GROUP=placeholder \
ECR_WEB_REPOSITORY=placeholder ECR_API_REPOSITORY=placeholder IMAGE_TAG=local \
WEB_ORIGIN=https://example.invalid DATABASE_URL=postgresql://placeholder \
S3_BUCKET_NAME=placeholder SNS_TOPIC_ARN=placeholder \
docker compose -f compose.deploy.yaml config --quiet
npm run infra:fmt
npm run infra:validate
```

`infra:validate` initializes each Terraform directory with backend disabled and
never plans or applies. It requires network access to install the constrained AWS
provider on first use. CI performs these checks independently.

Feature tests must cover state transitions, authorization/ownership, invalid
coordinates, optional missing photo, rejected uploads, notification failure, and
citizen/responder isolation. Integration tests use disposable PostgreSQL and
synthetic Cambodia locations. QA also performs mobile, keyboard, accessibility,
and positive end-to-end workflow checks.

Cloud evidence, once explicitly authorized, includes private RDS access, blocked
S3 public access, confirmed SNS test email, CloudWatch logs/alarms, and a
reproducible reviewed Terraform plan. A check counts as passed only when it ran.

As of 2026-12-09, `npm audit --omit=dev` reports three moderate advisories in
TypeORM 0.3.31's transitive `glob`/`minimatch` packages. npm proposes only a
breaking TypeORM 1.x force-upgrade. Track upstream releases and reassess before
deployment; do not use `npm audit fix --force` without migration review.
