# 0004 — Tech stack: Spring Boot + PostgreSQL backend, Expo client for Android and web

## Status

Accepted

## Context

The earlier ADRs set the shape of the system:

- a household-owned server reachable on the home network ([0001](0001-local-server.md))
- an Android app plus a web UI ([0002](0002-client-platforms.md))
- an offline-first Android app that syncs at home, with purchases recorded as events ([0003](0003-offline-first-sync.md))

The web UI is not just a read-only desk view. Members should be able to order items from it too, and the app may later grow other household tasks, such as cleaning rotas for the bathroom and kitchen, where it isn't clear in advance whether they will be used on the phone or in the browser. Features should therefore be written once and run on both clients.

Constraints:

- runs on modest household hardware, possibly ARM (Raspberry Pi)
- easy for a household to install and run
- one server API serves both clients

## Decision

### Backend

- **Language and framework:** Java (current LTS, Java 25) with **Spring Boot** (4.x), built with **Gradle**.
- **Database:** **PostgreSQL**. Schema changes are versioned with **Flyway** migrations that run on server start.
- **API:** a REST/JSON API described by an **OpenAPI** spec generated from the code (springdoc). The spec is the contract between the backend and the clients.
- **Sync endpoints:** the client pushes events it created (with IDs generated on the client), and pulls events newer than its last cursor. This implements [0003](0003-offline-first-sync.md) without a third-party sync framework.

### Clients

- **One TypeScript codebase** built with **Expo** (React Native), producing both:
  - the **Android app**, a native APK built locally (`npx expo prebuild` + Gradle). The Expo cloud build service (EAS) is not required.
  - the **web UI**, the same code exported for the browser via react-native-web
- **Typed API client** generated from the backend's OpenAPI spec, so client types follow the backend automatically.
- **Data access behind one interface** shared by all features:
  - on Android, backed by a local SQLite store (`expo-sqlite`) plus the sync protocol, so it works offline
  - on the web, backed by direct API calls (the web UI is used at home, online)

### Deployment

A multi-container setup with **Docker Compose**, started with `docker compose up -d`:

| Service | Contents |
|---|---|
| `db` | PostgreSQL (official image) |
| `server` | Spring Boot API |
| `web` | nginx serving the exported Expo web build and forwarding `/api` to `server`, so the browser talks to a single address and there is no cross-origin setup |
| `backup` | runs `pg_dump` on a schedule into a mounted folder |

All images should be available for both **arm64 and amd64**.

### Repository layout

One repository (monorepo):

- `server/`: Spring Boot project
- `client/`: Expo project (Android and web)
- `docker-compose.yml` at the root

### Out of scope

Receipt line-item recognition (on-device OCR with ML Kit, server-side processing, or an external service) gets its own ADR.

## Rationale

- **Spring Boot + PostgreSQL + Docker Compose** is the user's chosen backend: mature, well documented, and a stack the user wants to work with. Compose keeps installation to one command despite several services.
- **Expo over native Kotlin + a separate web UI**, so features like ordering or cleaning tasks are written once for both clients.
- **Expo over Flutter or Compose Multiplatform:**
  - Expo's web output is real HTML and feels like a normal web page. Flutter and Compose Multiplatform both draw onto a canvas on the web, and Compose Multiplatform's web target is the least mature.
  - Expo is recommended by the official React Native docs, has been developed since 2015, and is MIT-licensed. If Expo itself ever stopped, the app would still be a plain React Native project.
- **OpenAPI-generated client** bridges the two languages (Java and TypeScript) without hand-written duplicate types.
- **Custom event-log sync over a sync framework:** the data is mostly append-only events (purchases, payments into the pot, orders, fulfilments), so push/pull by cursor is simple. Frameworks like PowerSync or ElectricSQL would add services and complexity.

## Consequences

- **Two languages:** Java on the server, TypeScript in the clients. The OpenAPI spec is the contract, and regenerating the client becomes part of changing the API.
- **Hardware:** Spring Boot plus Postgres needs roughly 0.5–1 GB of memory and starts slowly. That's fine on a Raspberry Pi 4/5 or better, but tight on smaller devices.
- **Backups are no longer a single file.** The `backup` service and a documented restore procedure are part of the deliverable.
- **Weakest part of the web side:** react-native-web is stable but moves slowly. Complex web-only UI may hit its limits, and simple forms and lists won't.
- **Shared code needs discipline:** platform-specific code (camera, local storage) has to stay behind interfaces so the features themselves stay shared.
- **Installing the app:** the Android app is installed as an APK, not through the Play Store, unless that is decided later.
- **Compose service names and ports** become part of the install instructions in `README.md`.
