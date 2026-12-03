# Launchpad – Assignment 4: Docker Compose

Three-tier app: **React** (built by Vite, served by nginx) → **Express** API → **PostgreSQL**.

## Run

```sh
docker compose up -d --build     # or: docker-compose up -d --build
```

Open http://localhost:8080. Stop with `docker compose down` (add `-v` to wipe the database).

## Layout

| Path | What |
|---|---|
| `compose.yaml` | Services, networks, volume |
| `frontend/Dockerfile` | Multi-stage: node builds the React app, nginx serves it and proxies `/api` to the backend |
| `backend/Dockerfile` | Express API, production deps only, runs as non-root `node` user |
| `db/init.sql` | Schema and seed data, run on first start |

## Constraints

- **Isolated networks:** `frontend-net` (frontend ↔ backend) and `backend-net` (backend ↔ db, `internal: true`, no outside access). The frontend can't reach the database; only the backend sits on both networks.
- **Volumes:** the named volume `db-data` keeps Postgres data across `down`/`up`. `init.sql` is mounted read-only.

The backend waits for the Postgres healthcheck before it starts.
Database credentials default to `launchpad`. Override them with `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB` in the environment.

## CI/CD (Assignment 5)

`.github/workflows/ci.yml` runs on push to `main`, on pull requests, and manually from the Actions tab:

1. **Quality gate:** logs the run details and runs the frontend unit tests (`npm test`, Node's built-in test runner).
2. **Build:** `vite build`, then uploads `dist` as the artifact `dist-<commit sha>`.
3. **Compose smoke test:** starts the full stack and checks the frontend and `/api/health`.
4. **Package:** downloads the artifact, builds `frontend/Dockerfile.ci` (nginx serving that `dist`) and the backend, and pushes both to Docker Hub tagged `<commit sha>` and `latest`. Skipped on pull requests.

Needs the repository secrets `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN`.
