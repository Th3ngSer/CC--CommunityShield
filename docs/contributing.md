# Teammate setup and contribution guide

CommunityShield is an academic prototype using synthetic flood reports. A
report in this starter does not dispatch real help. Run commands from the
repository root unless a step says otherwise.

## 1. Get oriented

1. Copy the clone URL from the team's GitHub repository. Replace the placeholder
   below with that URL, then open the project directory:

   ```bash
   git clone YOUR_TEAM_REPOSITORY_URL
   cd CC--CommunityShield
   ```

2. Read the [engineering standard](AGENTS.md), [architecture](architecture.md),
   [API draft](api.md), and [database draft](database.md). The drafts need owner
   review before you implement a changed wire contract or migration.
3. Find your task in the [ownership index](assignments/README.md) and its linked
   individual assignment. Tell the task owner and lead when your change touches
   shared contracts, authentication, security, or another member's module.

Use Node.js 24.15.0 (`.nvmrc`), npm 11.12.1 or 12.2.3, and Docker Engine 29+
with Compose v5+. Use npm and the committed root `package-lock.json`; do not
switch package managers. Terraform 1.11–1.x is needed for infrastructure checks.

## 2. Run the local starter

Choose one of these setups. Keep `.env` files on your machine; they are ignored
by Git and contain local-only values. Do not use real AWS credentials or personal
emergency data in them.

### All services in Docker

```bash
cp .env.example .env
docker compose up --build
```

Open <http://localhost:3000>. In another terminal, check:

```bash
docker compose ps
curl --fail http://localhost:3000/api/v1/health
```

The health response contains `"status":"ok"`. The `/citizen`, `/admin`, and
`/responder` pages are starter shells; login and incident workflows are not
implemented yet. Stop the stack with `docker compose down`. Preserve the local
database/upload volumes; `docker compose down --volumes` deletes them.

### Run web and API on your host

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
npm ci
docker compose up -d postgres
npm run db:migrate
npm run dev
```

The root `.env` publishes PostgreSQL on `127.0.0.1:55432` by default. The
sample `apps/api/.env` uses that port in `DATABASE_URL`. If you change
`POSTGRES_PORT` or the local password, update `DATABASE_URL` to match. Keep
`localhost` in the host-run URL; `postgres:5432` is for containers on the
Compose network. No application migrations exist yet, so the migration command
currently reports that nothing is pending.

Check <http://localhost:3000>,
<http://localhost:3001/api/v1/health>, and the same-origin
<http://localhost:3000/api/v1/health>. If startup fails, run
`docker compose ps` and `docker compose logs --tail=100 postgres api web` locally;
remove secrets or private data before sharing logs. See [setup](setup.md) for
database password and volume notes.

## 3. Work on an assigned task

1. Pick a GitHub Issue or assignment ID and move it to **In Progress**. Start
   from an updated `develop` on a feature branch. For example, replace the
   sample issue ID and description with your task:

   ```bash
   git switch develop
   git pull --ff-only
   git switch -c feat/INC-12-report-form
   ```

   Infrastructure and documentation branches can use `infra/` and `docs/`.

2. Change only the task's files and coordinate shared files with their owners.
   Keep API authorization, status transitions, and persistence rules in
   `apps/api`; keep UI code in `apps/web`; keep plain wire types in
   `packages/contracts`. Do not copy ORM entities into shared contracts.
3. Add focused tests for behavior and update the relevant API, database, setup,
   or module README when behavior or interfaces change. Use synthetic data.
4. Run the checks below and record their actual results in your pull request:

   ```bash
   npm run format:check
   npm run lint
   npm run typecheck
   npm test
   npm run build
   docker compose config --quiet
   ```

   For Terraform changes, also run `npm run infra:fmt` and
   `npm run infra:validate` with Terraform installed. Validation initializes
   with the backend disabled; it does not create cloud resources.

5. Stage only your intended files and commit with a conventional prefix such
   as `feat:`, `fix:`, `docs:`, or `infra:`. Then run `git push -u origin HEAD`
   and open a pull request targeting `develop` (the default branch) using the
   repository PR template. Do not open feature PRs directly against `main`.
   Include the task ID, scope, test results, UI screenshots or API evidence
   when relevant, affected owners, and risks. Include a redacted Terraform plan
   summary only if an authorized plan was actually run.
6. Request at least one teammate review and request team lead (`@Th3ngSer`)
   review. Only the team lead merges pull requests into `develop` and promotes
   changes from `develop` to `main` (GitHub repository rulesets enforce this on
   both branches). Resolve feedback and wait for checks and lead merge.

## 4. Cloud collaboration rules

- Keep personal Terraform work in an isolated sandbox account/profile and
  state. Confirm the AWS account and region before any authorized plan. Do not
  share state files, backend configuration, credentials, or real `.tfvars`.
- Never run `terraform apply` or `terraform destroy`, deploy a shared
  environment, or publish a public service without explicit lead approval.
  The `dev` and `demo` roots are shared and currently create no resources.
- Module READMEs must explain inputs, actual outputs, dependencies, costs,
  validation evidence, and cleanup. Do not add fake outputs for unimplemented
  resources. Keep the state bucket separate from application resources.
- Use the [Week 1 evidence](evidence/week1-foundation.md) as a starter smoke
  test example, and report your own results. A passing health check does not
  prove that the full citizen-to-responder workflow works.

Report completed work, blockers, next tasks, hours, and evidence each week.
The [testing guide](testing.md) lists the later integration and QA checks.
