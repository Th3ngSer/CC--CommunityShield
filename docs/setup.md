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

The migration CLI reads `DATABASE_URL` from `apps/api/.env` (or an already set
environment variable). The password in that URL must match `POSTGRES_PASSWORD`
in the root `.env` used by Compose, and the URL port must match `POSTGRES_PORT`
(`55432` in the examples). Keep `localhost` in the URL for a host-run migration;
the `postgres` hostname works only inside the Compose network. If
you change the database password after the PostgreSQL volume is initialized,
update the database user's password too; changing `.env` alone does not update
an existing database.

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
