# Role-based access control

Permissions follow the project proposal's stakeholder responsibilities and FR2-FR25:

- **Administrator:** manage user accounts, role permissions, and system configuration.
- **HR:** create, edit, remove, and assign employee records; update availability; review, approve, and reject leave; view workforce dashboards and reports.
- **Manager:** generate, assign, adjust, publish, and view schedules; view and update availability; review, approve, and reject leave; view workforce dashboards and reports.
- **Employee:** view own shifts, submit leave, view own leave history, and receive own notifications.
- **All roles:** access their own profile/password and search employee records (FR3, FR4, FR8).

`backend/src/roles.js` defines explicit permissions. Administrator has no implicit bypass. Roles are read from the server-side user store on every authenticated request; client-supplied roles and JWT role claims do not grant access. `/api/me` returns the current role and permissions. Unknown users and roles fail authentication.

Use `requireAuth` followed by `requirePermissions(...)` on protected APIs. React pages load the app shell and request account data through `/api/me`. The dashboard redirects unauthenticated users to `/login`. Missing API authentication returns 401; insufficient permissions return 403. Multiple required permissions must all be granted.

These are access rules only: employee, scheduling, leave, reporting, account administration, and profile editing features are not implemented by this change. Their handlers must apply the appropriate permission guard when added. Self-service and `Own` permissions also require handlers to restrict records to the authenticated user's ID; role checks alone do not enforce record ownership.

Demo accounts in the in-memory store:

| Email | Role | Password |
| --- | --- | --- |
| `admin@example.com` | Administrator | `password123` |
| `hr@example.com` | HR | `password123` |
| `manager@example.com` | Manager | `password123` |
| `employee@example.com` | Employee | `password123` |

Successful login returns `user.name`, `user.email`, `user.role`, and `user.permissions`. Subsequent requests resolve the role from the server-side account; sending a different role or permissions in the login body does not change access. The React dashboard displays the authenticated account and its permissions.
