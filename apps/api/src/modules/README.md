# Backend module boundaries

Only `health` is implemented in the foundation. Add business modules as
feature-owned work, keeping controllers thin and invariants in services.

| Module                                   | Owner             | Boundary                                                 |
| ---------------------------------------- | ----------------- | -------------------------------------------------------- |
| `auth`, `users`                          | PANG Lythong      | authentication, session cookie, RBAC, user directory     |
| `incidents`, `assignments`, `statistics` | SOPHAT Odom       | incident lifecycle, transactional status history, counts |
| `uploads`                                | MENG Leangei      | authorized photo validation and storage adapter          |
| `notifications`                          | NETH Tithyarita   | post-commit notification adapter and failure logging     |
| `health`                                 | Shared foundation | non-sensitive liveness response                          |

GUOV Houysang owns API QA and validates admin behavior across these boundaries.
Modules must not write directly to another module's tables in ways that bypass
its invariants. The agreed endpoints are documented in `docs/api.md`.
