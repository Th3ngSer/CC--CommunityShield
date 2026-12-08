# Local setup

## Toolchain

Use Node.js 24.15.0 LTS and npm 12.2.3 locally (the pinned Node container ships
npm 11.12.1, which is also supported), Docker Engine 29+, Docker Compose v5+,
and Terraform 1.11–1.x for infrastructure checks. Exact JavaScript dependencies
are committed in the root lockfile. Do not use Yarn or pnpm.

## Host-run applications with containerized PostgreSQL

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
npm ci
docker compose up -d postgres
npm run db:migrate
npm run dev
```

There are no migrations until the ERD is approved, so `db:migrate` currently
reports that nothing is pending. Open `http://localhost:3000`; direct API health
is `http://localhost:3001/api/v1/health` and should return `status: "ok"`.

## Full Compose

```bash
cp .env.example .env
docker compose up --build
```

Use `docker compose down` to stop containers. `docker compose down --volumes`
deletes local database/upload volumes and should be used only when that data is
intentionally disposable.

Environment files are ignored. Local database credentials are development-only.
Do not copy them into AWS. The API does not connect to PostgreSQL at startup yet
because business persistence belongs to the database feature work.
