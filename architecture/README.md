# Architecture Decision Records

This folder records the architectural decisions behind this project and why they were made. Check here before assuming how a technical choice was made, or before re-deciding one.

## Convention

- One decision per file, named `NNNN-short-title.md` with a zero-padded, incrementing number (`0001-...`, `0002-...`).
- Each ADR has these sections:
  - **Status:** see below
  - **Context:** the situation and forces that call for a decision
  - **Decision:** what was decided
  - **Rationale:** why this option over the alternatives
  - **Consequences:** what follows from it, good and bad
- **Status lifecycle:** an ADR starts as **"Proposed — pending user review"** and becomes **Accepted** once the decision is agreed. Agents may set Accepted themselves, but an ADR only takes effect when it is merged into `main`, and **only the user merges ADR changes into `main`**. Agents never merge them or push them there directly. Later statuses are **Superseded by NNNN** or **Rejected**.
- Don't rewrite an Accepted decision in place. Write a new ADR that supersedes it.

## Index

| ADR | Title | Status   |
|-----|-------|----------|
| [0001](0001-local-server.md) | Start with a household-owned local server | Accepted |
| [0002](0002-client-platforms.md) | Android app plus server-hosted web UI | Accepted |
| [0003](0003-offline-first-sync.md) | Offline-first Android app that syncs at home | Accepted |
| [0004](0004-tech-stack.md) | Tech stack: Spring Boot + PostgreSQL backend, Expo client for Android and web | Accepted |
| [0005](0005-ui-theme.md) | UI theme: React Native Paper (Material Design 3) with generated light and dark color schemes | Accepted |
| [0006](0006-items-orders-receipts.md) | Domain model: desired items, orders and receipts | Accepted |
| [0007](0007-members-devices-admins.md) | Domain model: members, devices and admins | Accepted (bidding-time point superseded by 0008) |
| [0008](0008-pot-cycles-settlement.md) | Domain model: pot, cycles and settlement | Proposed — pending user review |
