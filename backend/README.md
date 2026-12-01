# CrewX Backend

Node.js and Express APIs with HTTP-only cookie JWT authentication.

- `src/server.js`: API registration and built frontend serving.
- `src/config.js`: port, token settings, and frontend build path.
- `src/routes/auth.js`: login, logout, and current user APIs.
- `src/routes/pages.js`: React app shell for frontend routes.
- `src/middleware/auth.js`: server-side authentication and permission checks.
- `src/roles.js`: role definitions.
- `src/data/users.js`: in-memory demo users.

Run `npm ci` and `npm run dev` here to start the API on port 5001.
During development, run Vite separately and open http://localhost:5173.
To serve both applications from Express, build the frontend first, then run
`npm start`.

See the [project README](../README.md) for configuration, API contracts, and demo
accounts, and [access control](../docs/access-control.md) for authorization rules.
