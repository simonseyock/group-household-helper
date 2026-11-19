# 0003 — Offline-first Android app that syncs at home

## Status

Accepted

## Context

The server is only reachable at home ([0001](0001-local-server.md)), but the shopping list is needed in the supermarket. Options: offline-first with sync at home, a VPN, exposing the server to the internet, or offline-first plus an optional VPN.

## Decision

The Android app works **offline for the shop**:

- Without a connection it shows the order list, cached from the last sync, and takes receipt photos. Everything else (ordering, checking storage, reviewing receipts, the pot) needs the server ([0009](0009-storage-pot-events.md)).
- When the server is reachable (normally on home Wi-Fi) it uploads queued photos and refreshes the order list.
- Remote access (VPN, exposing the server) is not part of the design for now. Reviewing receipts on the way home is a future goal, together with cloud instances.

## Rationale

- No network setup beyond running the server, and the server is never exposed to the internet.
- Works with poor reception in the shop.
- The server is the only place where data changes, so there's nothing to merge.

## Consequences

- **Stale data:** the list in the shop reflects the last sync.
- **Concurrent purchases:** two members can buy the same thing while apart. Since orders aren't stock levels, a double purchase only over-fulfils an order.
- The UI shows when the app last synced.
- The web UI is online-only, used at home.
- An optional VPN can be added later. The app would just sync more often.

## Changelog

- 2026-11-18: Distilled to about half the length. No decision changed. (#40)
- 2026-11-19: Offline narrowed to the cached order list and receipt photos (was: local copy of pot, orders and receipts with two-way sync). See 0009. (#PR)
