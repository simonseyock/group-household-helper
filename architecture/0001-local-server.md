# 0001 — Start with a household-owned local server

## Status

Accepted

## Context

Several members on several devices need a shared, consistent view of the household's pot, receipts and storage, so the data has to live somewhere central. The options were a self-hosted server, a hosted cloud service, a hybrid of both, or phones syncing with each other and no server at all.

## Decision

The first version stores the shared data on a server that the household runs on its own hardware, such as a Raspberry Pi, NAS or home PC. The server is reachable on the home network only. Clients (the Android app and the web UI) talk to that server.

This decision covers where the data lives. It does not rule out using external services for individual features, such as receipt recognition. Each of those is its own decision.

## Rationale

- It's the simplest way to start: no hosting costs, no accounts or multi-tenant handling, and no data from other households to be responsible for.
- A central server gives every member the same view of the pot and storage, which phone-to-phone sync makes hard.
- A hosted option can be added later if the project grows beyond single households.

## Consequences

- Someone in the household has to run the server, so installation must be simple (for example a single container).
- The server can't be reached away from home (for example at the supermarket). [0003](0003-offline-first-sync.md) handles that.
- Backups are the household's responsibility. The project should make them easy.
