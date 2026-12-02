# group-household-helper

A self-hosted app for a shared household. It manages a common money pot, reads line items from scanned receipts, and keeps a list of orders for household supplies ("buy 2 packages of penne"), which are fulfilled automatically once receipts show the items were bought. The data stays on the household's own server. See [MISSION.md](MISSION.md).

This project is mainly a way to learn about agentic coding workflows: most of the code and docs are written by AI agents, following [AGENTS.md](AGENTS.md). The goal is still a working app that a household can actually use.

- **Clients:** Android app and web UI from one Expo (React Native, TypeScript) codebase
- **Server:** Spring Boot (Java) + PostgreSQL, run with Docker Compose on household hardware (Pi, NAS, home PC)

The full stack and its rationale are in [docs/architecture/decisions/0004-tech-stack.md](docs/architecture/decisions/0004-tech-stack.md).

## Development

### Prerequisites

| Tool | Needed for |
|---|---|
| Docker with the Compose plugin | Running the full stack (`db`, `server`, `web`, `backup`) |
| JDK 25 | Building and running the Spring Boot server (`server/`) outside Docker |
| Node.js (current LTS) with npm | The Expo client (`client/`) |
| Android SDK (for example via Android Studio) | Building the Android APK locally |

### Repository layout

- `server/`: Spring Boot API (Gradle). Every endpoint is under `/api`.
- `client/`: Expo app (Android and web). Its `Dockerfile` builds the web export and serves it with nginx.
- `docker-compose.yml`: the `db`, `server` and `web` services.

### Run the full stack

```bash
cp .env.example .env          # optional: change the port or database password
docker compose up -d --build
```

Only `web` is published on the host, on port `8080` by default (`WEB_PORT`). It serves the web UI and forwards `/api` to the server:

- Web UI: http://localhost:8080/
- Health check: http://localhost:8080/api/actuator/health. This should return `"status":"UP"` with `db` UP.

### API

The API is served under `/api`. Its OpenAPI spec is at http://localhost:8080/api/v3/api-docs.

```bash
# create an order
curl -X POST http://localhost:8080/api/orders \
  -H 'Content-Type: application/json' -d '{"item":"Penne","amount":2}'

# list open orders (status: open | fulfilled; omit for all)
curl 'http://localhost:8080/api/orders?status=open'
```

Database schema changes are Flyway migrations in `server/src/main/resources/db/migration/`. They are applied automatically when the server starts.

Stop the stack with `docker compose down`. Add `-v` to also delete the database volume.

### Develop the client

```bash
cd client
npm install
npm run web        # Expo dev server in the browser
npm run typecheck  # TypeScript check
npm run lint       # ESLint (Expo config), fails on any warning
npm test           # Jest tests
```

The Expo dev server runs on its own origin (http://localhost:8081 by default), so it can't use the relative `/api` path that the `web` container proxies. To develop against the running stack, start the stack with that origin allowed and point the client at the API:

```bash
ALLOWED_ORIGINS=http://localhost:8081 docker compose up -d   # or set it in .env
cd client
EXPO_PUBLIC_API_BASE_URL=http://localhost:8080/api npm run web
```

`ALLOWED_ORIGINS` takes a comma-separated list and is empty by default. Production needs no CORS, because nginx serves the web UI and the API from the same origin.

#### Client structure

All client code is under `client/src/`:

- `src/app/`: the routes (Expo Router, [ADR 0012](docs/architecture/decisions/0012-client-navigation.md)). Every file in it becomes a URL: `src/app/index.tsx` is the start screen at `/`, and `src/app/storage/index.tsx` is the Storage sub-app at `/storage`. `src/app/_layout.tsx` holds the providers and the stack. Route files only re-export a screen from a feature folder, so put nothing else in `src/app/`.
- `src/start/`: the start screen, with one button per sub-app
- `src/buy/`: the Buy sub-app (a placeholder for now)
- `src/storage/`: the Storage sub-app: storage places (screen, plus the `StoragePlacesRepository` interface it uses for data access)
- `src/navigation/`: the app bar and the navigation theme
- `src/orders/`: the orders feature (screen, plus the `OrdersRepository` interface it uses for data access)
- `src/data/RepositoriesContext.tsx`: provides the repositories to all features. Each platform or test supplies its own implementations (ADR 0004).
- `src/api/`: the API client. `generated/` is generated code, so don't edit it by hand.

#### Regenerating the API client

The client is generated from `client/openapi.json`, a committed snapshot of the server's OpenAPI spec. After changing the API:

```bash
docker compose up -d --build   # the server with the API change must be running
cd client
npm run api:fetch              # download the spec into openapi.json (OPENAPI_URL overrides the default http://localhost:8080/api/v3/api-docs)
npm run api:generate           # regenerate src/api/generated/
```

Commit `openapi.json` and `src/api/generated/` together with the server change.

#### Theme

The UI uses React Native Paper (Material Design 3). See [ADR 0005](docs/architecture/decisions/0005-ui-theme.md).

- Theme code lives in `client/src/theme/`. Screens read colors and spacing with `useAppTheme()` instead of hard-coding them.
- The light and dark color schemes in `client/src/theme/colors.ts` are generated from three seed colors. Don't edit that file by hand. To change the palette, edit `SEEDS` in `client/scripts/generate-theme-colors.ts` and run:

  ```bash
  npm run theme:colors
  ```

### Test

```bash
cd server && ./gradlew test   # server tests
cd client && npm test         # client tests (Jest + React Native Testing Library)
```

The server's integration tests start a throwaway PostgreSQL with [Testcontainers](https://testcontainers.com/), so Docker must be running. Nothing else is needed: the container is started and removed automatically.

Client tests sit next to the code they test (`*.test.tsx`). Screens get a fake repository through `RepositoriesProvider` instead of calling the API.

#### End-to-end test

```bash
cd e2e
npm ci
npm test   # downloads Chromium on first run, then builds and starts the stack and runs the browser test
```

This builds and starts the real Compose stack (`db`, `server`, `web`) under its own project name (`ghh-e2e-<pid>`), on a free port and with a fresh database. It doesn't touch a stack you already have running. Playwright then drives the web UI through nginx in Chromium: it creates an order, reloads, and checks the order through `/api/orders`. Afterwards the stack's containers, volume and built images are removed, whether the test passed or not.

The e2e stack runs with the **test clock** enabled (`TEST_CLOCK=true`), so tests can move the server's time forward with `POST /api/test/clock/advance` (`{"minutes": 30}`) instead of waiting. The endpoint doesn't exist in any other stack. Never enable it for a real household.

To run the test against a stack that is already up instead, set its address: `E2E_BASE_URL=http://localhost:8080 npm test`. That stack is left running. Start it with `TEST_CLOCK=true` for the tests that move the clock.

If Chromium fails to start on Linux because of missing system libraries, install them once with `sudo npx playwright install-deps chromium`.

### Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs on every pull request and every push to `main`, with three jobs:

- **Server:** `./gradlew test` (including the Testcontainers tests), then `./gradlew bootJar`, on JDK 25
- **Client:** `npm ci`, `npm run typecheck`, `npm run lint`, `npm test` and `npx expo export --platform web`
- **End-to-end:** builds the Compose images, starts the stack and runs the Playwright test

Gradle and npm dependencies are cached. The workflow can also be started by hand from the Actions tab.

## Project docs

- [MISSION.md](MISSION.md): what the project is for and its principles
- [AGENTS.md](AGENTS.md): how agents (and humans) work on this repo
- [docs/](docs/): requirements and architecture, see below
- [docs/architecture/](docs/architecture/): architecture decision records (`decisions/`) and diagrams (`diagrams/`)
- [docs/requirements/](docs/requirements/): user stories, one file per topic
