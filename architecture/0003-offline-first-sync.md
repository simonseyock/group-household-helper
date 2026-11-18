# 0003 — Offline-first Android app that syncs at home

## Status

Accepted

## Context

The server is only reachable at home ([0001](0001-local-server.md)), but the shopping list is needed in the supermarket. Options: offline-first with sync at home, a VPN, exposing the server to the internet, or offline-first plus an optional VPN.

## Decision

The Android app is **offline-first**:

- It keeps a local copy of the pot, open orders and pending receipts, and reads and writes only against it.
- When the server is reachable (normally on home Wi-Fi) it pushes local changes and pulls others'.
- Remote access (VPN, exposing the server) is not part of the design for now.

## Rationale

- No network setup beyond running the server, and the server is never exposed to the internet.
- Works with poor reception in the shop.

## Consequences

- **Stale data:** the list in the shop reflects the last sync.
- **Concurrent edits:** two members can act on the same data while apart. Recording purchases as events, not overwriting state, keeps both purchases and the pot correct. Since orders aren't stock levels, a double purchase only over-fulfils an order. The data model must plan for this from the start.
- The UI shows when the app last synced.
- The web UI is online-only, used at home.
- An optional VPN can be added later. The app would just sync more often.

## Changelog

- 2026-11-18: Distilled to about half the length. No decision changed. (#40)
