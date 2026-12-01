# CrewX Backend

Node.js and Express application with cookie-based JWT authentication.

- `src/server.js`: server entry point and route registration.
- `src/config.js`: runtime settings and the path to `../frontend/public`.
- `src/routes/`: authentication APIs and protected page routes.
- `src/middleware/`: authentication and permission guards.
- `src/roles.js`: role and permission definitions.
- `src/data/users.js`: in-memory demo accounts.

## Run

From this directory:

```sh
npm ci
npm run dev
```

Use `npm start` to run without file watching. The backend serves the frontend
at http://localhost:5001 by default. No separate frontend server is required.

See [access control](../docs/access-control.md) for demo accounts and permissions.
