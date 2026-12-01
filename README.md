# CrewX

Smart Crew Scheduling and Workforce Management System.

## Project structure

```text
CrewX/
├── backend/             # Express server, authentication, and npm package files
│   └── src/             # Routes, middleware, configuration, and demo data
├── database/            # Database resources (reserved for future persistence)
├── docs/                # Project and technical documentation
├── frontend/
│   └── public/          # HTML pages and CSS served by the backend
├── .gitignore
└── README.md
```

## Run locally

Requires Node.js and npm. From the repository root:

```sh
cd backend
npm ci
npm run dev
```

Open http://localhost:5001. Use `npm start` to run without file watching.
From the repository root, you can also use `npm --prefix backend run dev`.

The server accepts `PORT` (default `5001`) and `JWT_SECRET` environment variables.
Set a private `JWT_SECRET` for deployment; the default is for local development only.

Authentication currently uses an in-memory demo user store. See
[role-based access control](docs/access-control.md) for permissions and demo accounts.

## Components

- [Backend](backend/README.md)
- [Frontend](frontend/README.md)
- [Database](database/README.md)
- [Documentation](docs/README.md)
