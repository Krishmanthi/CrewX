# CrewX Frontend

React, TypeScript, Vite, and Tailwind CSS.

- `src/features/landing`: landing page.
- `src/features/auth`: API-connected login and account recovery availability.
- `src/features/dashboard`: authenticated account and permissions view.
- `src/lib/api.ts`: typed API requests with cookie credentials and error handling.
- `src/app/routes`: application routes.

Run `npm ci` and `npm run dev` here, with the backend running on port 5001.
Open http://localhost:5173. Vite proxies `/api` to the backend.
`VITE_API_BASE_URL` defaults to `/api`; no `.env` file is required.

Use `npm run lint` and `npm run build` to validate. The build produces `dist`,
which Express serves when running the backend. See the [project README](../README.md)
for the full setup, API contract, and demo accounts.
