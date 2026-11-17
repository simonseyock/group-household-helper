# group-budgeting

A self-hosted app for a shared household. It manages a common money pot, reads line items from scanned receipts, and keeps a list of orders for household supplies ("buy 2 packages of penne"), which are fulfilled automatically once receipts show the items were bought. The data stays on the household's own server. See [MISSION.md](MISSION.md).

- **Clients:** Android app and web UI from one Expo (React Native, TypeScript) codebase
- **Server:** Spring Boot (Java) + PostgreSQL, run with Docker Compose on household hardware (Pi, NAS, home PC)

The full stack and its rationale are in [architecture/0004-tech-stack.md](architecture/0004-tech-stack.md).

## Development

### Prerequisites

| Tool | Needed for |
|---|---|
| Docker with the Compose plugin | Running the full stack (`db`, `server`, `web`, `backup`) |
| JDK 25 | Building and running the Spring Boot server (`server/`) outside Docker |
| Node.js (current LTS) with npm | The Expo client (`client/`) |
| Android SDK (for example via Android Studio) | Building the Android APK locally |

### Setup, run and test

No code yet. Commands will be added here as they are established.

## Project docs

- [MISSION.md](MISSION.md): what the project is for and its principles
- [AGENTS.md](AGENTS.md): how agents (and humans) work on this repo
- [architecture/](architecture/): architecture decision records
