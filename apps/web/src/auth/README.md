# Auth (shared sign-in and citizen registration)

- `/login`: one sign-in page for every role. After sign-in the role decides the
  portal: ADMIN → `/admin`, RESPONDER → `/responder`, CITIZEN → `/citizen`, or
  back to the page the user tried to open when it belongs to their portal
  (`?next=`, see `lib/roles.ts`). There is no role picker.
- `/register`: public registration, citizens only. The request body is
  `{ displayName, email, password }`; it has no role field.
- `components/require-role.tsx`: wraps each portal layout. No session → `/login`;
  wrong role → the user's own portal. This is UI only.

## Integration status

`NEXT_PUBLIC_AUTH_USE_MOCK` (default `true`) selects `api/mock-auth.ts`, because
the API implements only `GET /health`. The mock sends nothing to a server and
stores no password or token. Demo accounts (any password):
`admin@communityshield.demo`, `responder@communityshield.demo`,
`citizen@communityshield.demo`. Citizens registered in demo mode last for the
browser tab.

With the flag set to `false`, `api/auth-api.ts` calls the endpoints proposed in
`docs/api.md`: `POST /auth/login`, `POST /auth/register`, `GET /auth/me`,
`POST /auth/logout`.

## Still needed from the backend (auth owner)

- Implement those endpoints; registration must always assign `CITIZEN` and
  reject unknown fields such as `role`; duplicate email returns 409.
- Enforce roles on every API route. The frontend guard can be bypassed.
- CSRF token delivery (`GET /auth/csrf` is only proposed), then send the token
  from `auth-api.ts`.
- Password policy (the form uses a provisional minimum of 8 characters).
- Forgot password and "remember me" are not in the API contract, so the forms
  do not offer them.
