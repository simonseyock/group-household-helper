# 0001 — Start with a household-owned local server

## Status

Accepted

## Context

Members on several devices need one shared view of the pot, receipts and storage. Options: self-hosted server, cloud service, hybrid, or phone-to-phone sync without a server.

## Decision

The shared data lives on a server the household runs on its own hardware (Raspberry Pi, NAS, home PC), reachable on the home network only. The Android app and web UI talk to it. External services for single features (such as receipt recognition) are separate decisions.

## Rationale

- Simplest start: no hosting costs, no accounts or multi-tenancy, no other households' data.
- A central server gives everyone the same view, which phone-to-phone sync makes hard.
- Hosting can be added later.

## Consequences

- Installation must be simple (for example one container).
- Not reachable away from home. [0003](0003-offline-first-sync.md) handles that.
- Backups are the household's job. The project should make them easy.

## Changelog

- 2026-11-18: Distilled to about half the length. No decision changed. (#40)
