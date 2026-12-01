# Architecture Decision Records

This folder records the architectural decisions behind this project and why they were made. Check here before assuming how a technical choice was made, or before re-deciding one.

- [`decisions/`](decisions/): the architecture decision records (ADRs)
- [`diagrams/`](diagrams/): the diagrams of the system

## Convention

- One decision per file in `decisions/`, named `NNNN-short-title.md` with a zero-padded, incrementing number (`0001-...`, `0002-...`).
- Each ADR has these sections:
  - **Status:** see below
  - **Context:** the situation and forces that call for a decision
  - **Decision:** what was decided
  - **Rationale:** why this option over the alternatives
  - **Consequences:** what follows from it, good and bad
  - **Changelog:** only once an Accepted ADR has been changed (see below)
- **Status lifecycle:** an ADR starts as **"Proposed — pending user review"** and becomes **Accepted** once the decision is agreed. Agents may set Accepted themselves, but an ADR only takes effect when it is merged into `main`, and **only the user merges ADR changes into `main`**. Agents never merge them or push them there directly. A proposal that isn't taken up becomes **Rejected**.
- **Changing a decision:** edit the ADR in place, including Accepted ones, so each file always states the current decision. There are no superseding ADRs. Every change to an Accepted ADR adds a line to a `## Changelog` section at the end of the file: the date, what changed in a few words, and the PR. The exact earlier wording is in git. If a change affects another ADR, edit that one in place too, with its own changelog line.

  ```markdown
  ## Changelog

  - 2026-11-18: Solidary bidding happens only at the end of a cycle (was: start or end). See 0008. (#39)
  ```

- **Keep ADRs short:** aim for under 500 words. State the decision and the reasons that decided it. Leave out restated context from other ADRs, implementation detail that belongs in code or `README.md`, and minor alternatives. Link instead of repeating.

## Diagrams

Three diagrams describe the system. The number in front of each file name is its zoom level: 0 is the furthest out, and each higher number zooms further in.

- `diagrams/0-system-context.svg`: the system from outside
- `diagrams/1-containers.svg`: its parts and the devices they run on
- `diagrams/2-domain-model.drawio.svg`: the domain model inside the server

### System context and containers (0, 1)

Two [C4](https://c4model.com/) diagrams show the system from outside. They are plain SVG files, edited as text or in any SVG editor.

- [`diagrams/0-system-context.svg`](diagrams/0-system-context.svg) (C4 level 1): the people, the devices they use, the app as one box, and the external systems it talks to.
- [`diagrams/1-containers.svg`](diagrams/1-containers.svg) (C4 level 2): the parts of the app (containers) inside dashed frames for the devices they run on, and the same external systems.

**Conventions**

- **C4 colours:** people `#08427b`, the software system `#1168bd`, containers `#438dd5`, external systems `#8c8c8c`. Devices are white boxes in level 1 and dashed frames in level 2.
- **Planned parts** that aren't decided yet are light grey with a dashed border, and so are their arrows. Once decided, they become solid or are removed.
- **Arrows** say what flows, with the technology in grey brackets, for example "Syncs orders, uploads photos [REST/JSON, home Wi-Fi]".
- **Software only:** physical things such as the cash box or paper receipts stay out. Outsiders that never appear in bookings stay out too.
- Each diagram has a title, a subtitle naming its C4 level, and a legend.

**Keep them current:** a PR that adds, removes or changes a person, a device type, a container (or its technology), an external system or a connection between them updates the diagrams in the same PR.

![System context](diagrams/0-system-context.svg)

![Containers](diagrams/1-containers.svg)

### Domain model (2)

[`diagrams/2-domain-model.drawio.svg`](diagrams/2-domain-model.drawio.svg) shows the domain model: entities, their fields and how they relate, with plain state, immutable events and settings in different colours. It's an SVG with the draw.io diagram embedded, so it displays anywhere and can be edited in [draw.io](https://app.diagrams.net/) (or the draw.io VS Code extension) without exporting.

**Keep it current:** every change to the domain model, in an ADR or in code, updates the diagram in the same PR.

![Domain model](diagrams/2-domain-model.drawio.svg)

## Index

| ADR | Title | Status   |
|-----|-------|----------|
| [0001](decisions/0001-local-server.md) | Start with a household-owned local server | Accepted |
| [0002](decisions/0002-client-platforms.md) | Android app plus server-hosted web UI | Accepted |
| [0003](decisions/0003-offline-first-sync.md) | Offline-first Android app that syncs at home | Accepted |
| [0004](decisions/0004-tech-stack.md) | Tech stack: Spring Boot + PostgreSQL backend, Expo client for Android and web | Accepted |
| [0005](decisions/0005-ui-theme.md) | UI theme: React Native Paper (Material Design 3) with generated light and dark color schemes | Accepted |
| [0006](decisions/0006-items-orders-receipts.md) | Domain model: storage, orders and receipts | Accepted |
| [0007](decisions/0007-members-devices-admins.md) | Domain model: members, devices and admins | Accepted |
| [0008](decisions/0008-pot-cycles-settlement.md) | Domain model: pot, cycles and settlement | Accepted |
| [0009](decisions/0009-storage-pot-events.md) | Storage: pot bookings as events, plain state for the rest | Accepted |
| [0010](decisions/0010-settlement.md) | Settlement: its own model, for the pot and other payments | Accepted |
| [0011](decisions/0011-shopping-trips.md) | Domain model: shopping trips and ticks | Accepted |
