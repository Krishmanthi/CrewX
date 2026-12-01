# CrewX

Smart Crew Scheduling and Workforce Management System.

## Project structure

```text
backend/     Express APIs, authentication, role permissions, and demo users
frontend/    React + TypeScript + Vite application
  src/       Pages, routing, and shared API client
  public/    Static assets
  dist/      Generated production build (ignored by Git)
database/    Reserved for database schemas and migrations
docs/        Project documentation
```

## Development setup

Install Node.js compatible with the frontend's Vite version (Node 22.12+), and npm.
From the repository root, install both applications:

```sh
npm --prefix backend ci
npm --prefix frontend ci
```

Start these in two separate terminals:

```sh
# Terminal 1: API on http://localhost:5001
npm --prefix backend run dev
```

```sh
# Terminal 2: React application on http://localhost:5173
npm --prefix frontend run dev
```

Open **http://localhost:5173**. Vite proxies `/api` requests to the backend on
port 5001, allowing cookie authentication through the frontend origin.
No frontend environment file is required. `frontend/.env.example` documents the
optional `VITE_API_BASE_URL`, which defaults to `/api`. If the backend port changes,
update the proxy target in `frontend/vite.config.ts` as well.

## Authentication flow

The login page calls `POST /api/login` and navigates to `/dashboard` on success.
The dashboard calls `GET /api/me` to load the user's name, role, and permissions.
Refreshing the dashboard restores the session using the HTTP-only cookie.
Unauthenticated or expired sessions return to `/login`. Sign out calls
`POST /api/logout` to clear the cookie. Tokens are never stored in local storage.

“Remember this device” keeps the cookie for the one-hour token lifetime. When
unchecked, the cookie has no persistent expiry; the token still expires after one hour.

| API | Request | Result |
| --- | --- | --- |
| `POST /api/login` | JSON `{ "email": "admin@example.com", "password": "password123", "rememberDevice": true }` | Sets cookie and returns user details |
| `GET /api/me` | Authentication cookie | Current user, permissions, and token expiry |
| `POST /api/logout` | Authentication cookie | Clears cookie |

Invalid login input returns 400; incorrect credentials or missing/expired sessions
return 401. Insufficient permissions return 403. Unknown API endpoints return JSON 404.

### Demo accounts

All accounts use `password123`:

| Email | Role |
| --- | --- |
| admin@example.com | Administrator |
| hr@example.com | HR |
| manager@example.com | Manager |
| employee@example.com | Employee |

Users are currently stored in memory. Password recovery emails, scheduling,
employee management, and leave APIs are not implemented. The login roster is a
static visual preview; the dashboard displays actual account data from the API.
See [access control](docs/access-control.md) for permission details.

## Build and serve together

```sh
npm --prefix frontend run build
npm --prefix backend start
```

Open **http://localhost:5001**. Express serves `frontend/dist`, including React
routes such as `/login` and `/dashboard`, alongside `/api`. Rebuild after frontend
changes. Starting only the backend before building will not serve the React UI.

The backend reads `PORT` (default `5001`), `JWT_SECRET`, and `NODE_ENV` from the
process environment. The default JWT secret is for local development only.
For deployment, set a private `JWT_SECRET` and `NODE_ENV=production`, and serve
through HTTPS: production authentication cookies require a secure connection.
Keep the frontend and API on the same origin.

## Validation

```sh
npm --prefix frontend run lint
npm --prefix frontend run build
```

## Components

- [Backend](backend/README.md)
- [Frontend](frontend/README.md)
- [Database](database/README.md)
- [Documentation](docs/README.md)

## API contract

The agreed frontend/backend API reference is [the API contract](docs/crewx-api-contract.pdf)
([searchable text](docs/crewx-api-contract.txt)). Use it when implementing future
API integrations. It specifies target behavior, including endpoints marked Needed;
its presence does not mean those endpoints are implemented.

The contract calls for credentialed CORS for separate frontend origins. The current
implementation uses a Vite proxy during development and same-origin serving for
production; separate-origin deployment still needs configuration.
