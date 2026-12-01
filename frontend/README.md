# CrewX Frontend

The current frontend uses plain HTML, CSS, and browser JavaScript:

- `public/index.html`: sign-in page.
- `public/dashboard.html`: authenticated dashboard.
- `public/style.css`: shared styles.

The Express backend serves these files and handles `/api` requests on the same
origin. Start the application using the [backend instructions](../backend/README.md).
There is no separate frontend dependency installation or build step.
