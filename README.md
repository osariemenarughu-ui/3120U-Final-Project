# TrackIt Assignment API

For Version 2 of TrackIt, I worked on the backend. I built on Partner 1’s Express and login setup to add MongoDB storage and API routes for creating, viewing, updating, and deleting assignments. I used the existing login system to make sure users can only access their own assignments. My part also included deploying the backend to Render and verifying its connection to MongoDB Atlas. The API is available for Partner 3 to connect to the Angular frontend.

## Run the backend

From `backend`, install the locked dependencies with `npm ci` and start the server with `npm start`. Use a Node version that supports `--env-file-if-exists` and the versions in `backend/package-lock.json`.

Create `backend/.env` locally with `MONGODB_URI` set to the team’s database connection string and `SESSION_SECRET` set to a private random value. `PORT` defaults to `3000`. For a cloud deployment, set the variables on the backend service and use `NODE_ENV=production` with HTTPS. The repository ignores `.env`.

## Render backend settings

Create a Node web service for the Git branch containing Version 2. Set the root directory to `backend`, the build command to `npm ci`, and the start command to `npm start`. Set `MONGODB_URI`, `SESSION_SECRET`, and `NODE_ENV=production` in Render's environment settings. Render supplies `PORT`. Use the service's outbound IP ranges when setting up Atlas network access.

## Partner 3 handoff

Send JSON with `Content-Type: application/json` for `POST` and `PUT`. Register at `POST /api/auth/register` using `username`, `password`, `email`, and `displayName`. Log in at `POST /api/auth/login` with `username` and `password`. Keep the `trackit.sid` cookie for later requests. `GET /api/auth/user` returns the current user or `null`. Log out with `POST /api/auth/logout` and a JSON body of `{}`.

| Method | Path | Success |
| --- | --- | --- |
| GET | `/api/assignments` | `200` with an array of the signed in user’s assignments |
| GET | `/api/assignments/:id` | `200` with one assignment |
| POST | `/api/assignments` | `201` with the created assignment |
| PUT | `/api/assignments/:id` | `200` with the saved assignment |
| DELETE | `/api/assignments/:id` | `204` with an empty response |

Use the assignment’s MongoDB `_id` in the URL. Send `title`, `course`, and `dueDate` (`YYYY-MM-DD`) when creating or updating. Optional values are `priority` (`Low`, `Medium`, `High`), `status` (`Not Started`, `In Progress`, `Completed`), and `description`. Omitting optional fields on create uses the model defaults. Omitting them on update keeps their saved values.

Guests receive `401` for assignment routes when the request has the expected format. An authenticated request for an ID that is missing or belongs to someone else receives `404`. Partner 1’s session cookie uses `SameSite=Lax`. Confirm the final frontend and API origins before deploying the browser integration, since browser cookie policy applies to cross-site requests.

## Verify the API in Postman

Run these checks against the local backend first, then repeat with the deployed base URL. Send JSON on requests with a body. Use disposable test accounts and a test assignment.

1. `GET /` should return `200`. Register with `POST /api/auth/register` and expect `201`. Log in with `POST /api/auth/login` and expect `200`. Confirm Postman sends the `trackit.sid` cookie on subsequent requests.
2. `POST /api/assignments` with `{"title":"TrackIt API test","course":"INFR3120","dueDate":"2026-12-07"}` should return `201`. Copy the returned `_id`. Confirm the test document appears in the `assignments` collection in Atlas.
3. `GET /api/assignments` and `GET /api/assignments/:id` should return `200` and include the new record. Send the same fields plus `"status":"Completed"` to `PUT /api/assignments/:id` and confirm the updated status with a follow up `GET`.
4. Log out with `POST /api/auth/logout` and body `{}`. Confirm `GET /api/auth/user` returns `{"user":null}`. Repeat `PUT` and `DELETE` as a guest and expect `401` for both.
5. Sign in with a second test account. Repeat `PUT` and `DELETE` for the first account’s assignment and expect `404`. Sign back in as the first account and confirm the assignment is still present.
6. As the owner, `DELETE /api/assignments/:id` should return `204`. The next `GET` should return `404`, and the same document should be gone from the Atlas collection.

## Sources and authorship

- **INFR3120 MEAN Stack Development lecture**. Course concepts for Express routing and middleware and for separating models from controllers.
- **INFR3120 MongoDB lecture**. Course concepts for MongoDB collections, documents, and CRUD.
- **INFR3120 Tutorial Activity 2A, Setting Up MongoDB Atlas and Connecting with MongoDB Compass**. Course reference for Atlas database users, IP access, and connection strings.
- **Team TrackIt repository, Version 1, commit `28823a6`**. The existing EJS forms and storage script supplied the assignment fields and valid choices. The backend supplied the login middleware, session user ID, and database configuration. Partner 1's original source comments remain in their code.
- **OpenAI assistance with deployment and documentation**. Helped troubleshoot the MongoDB connection during deployment to Render and format the README.
- **Assignment API authorship**. OpenAI also helped draft the assignment API.
- **Render, deployment configuration reference**. [Deploy a Node Express App](https://render.com/docs/deploy-node-express-app), [Monorepo Support](https://render.com/docs/monorepo-support), [Environment Variables and Secrets](https://render.com/docs/configure-environment-variables), and [Outbound IP Addresses](https://render.com/docs/outbound-ip-addresses). Used for the deployment settings in this README.

