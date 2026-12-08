# Frontend feature boundaries

Feature components and hooks belong here once their owners implement them.
Keep route files thin, use server components by default, and use the single API
client under `src/lib/api`. Frontend route checks improve UX but never replace
API authorization.
