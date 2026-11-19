# 0004 — Tech stack: Spring Boot + PostgreSQL backend, Expo client for Android and web

## Status

Accepted

## Context

Given [0001](0001-local-server.md)–[0003](0003-offline-first-sync.md): a local server, an Android app plus web UI, and an offline-first app that syncs events. The web UI is a full client (members order from it too), and features such as cleaning rotas may be used on either, so features should be written once for both. Constraints: modest, possibly ARM hardware, easy installation, one API for both clients.

## Decision

**Backend**

- Java 25 with Spring Boot 4, built with Gradle.
- PostgreSQL, with Flyway migrations that run on server start.
- REST/JSON API with an OpenAPI spec generated from the code (springdoc). The spec is the contract with the clients.
- Sync: clients push events they created (client-generated IDs) and pull events newer than their cursor. No third-party sync framework.

**Clients**

- One TypeScript codebase with Expo (React Native): the Android APK, built locally without EAS (`npx expo prebuild` + Gradle), and the web UI via react-native-web.
- An API client generated from the OpenAPI spec.
- Data access behind one interface: SQLite (`expo-sqlite`) plus sync on Android, direct API calls on the web.

**Deployment:** Docker Compose with `db` (PostgreSQL), `server` (Spring Boot), `web` (nginx serving the web build and forwarding `/api`, so there's one origin) and `backup` (scheduled `pg_dump`). Images for arm64 and amd64.

**Repository:** one monorepo with `server/`, `client/` and `docker-compose.yml`.

Receipt recognition gets its own ADR.

## Rationale

- **Spring Boot, PostgreSQL, Compose:** mature, and the stack the user wants to work with. Compose keeps installation to one command.
- **Expo over native Kotlin plus a separate web UI:** features are written once.
- **Expo over Flutter or Compose Multiplatform:** Expo's web output is real HTML, while the others draw on a canvas. Expo is recommended by React Native, mature and MIT-licensed, and stays a plain React Native app if Expo stops.
- **Generated API client:** no hand-written duplicate types across Java and TypeScript.
- **Own event sync:** the data is mostly append-only events, so push/pull by cursor is simple. PowerSync or ElectricSQL would add services.

## Consequences

- Two languages. Regenerating the client is part of every API change.
- Spring Boot plus Postgres needs about 0.5–1 GB of memory: fine on a Raspberry Pi 4/5, tight below.
- Backups need the `backup` service and a documented restore.
- react-native-web moves slowly. Complex web-only UI may hit limits.
- Platform-specific code (camera, storage) stays behind interfaces.
- The app is installed as an APK, not from the Play Store.
- Compose service names and ports are part of the install instructions.

## Changelog

- 2026-11-18: Distilled to about half the length. No decision changed. (#40)
