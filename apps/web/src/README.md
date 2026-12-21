# Frontend source layout

- `app/`: Next.js routes only. Keep route files thin.
- `admin-portal/`, `citizen-portal/`, `responder-portal/`: one folder per portal,
  split into `api/`, `components/`, `hooks/`, `lib/`, `types/` and `views/` (full
  screens) as needed.
- `auth/`: login and registration.
- `shared/`: components, UI primitives and the API client used by every portal.

Portals must not import from each other; move common code to `shared/`. Use the
single API client under `shared/lib/api`. Frontend route checks improve UX but
never replace API authorization.
