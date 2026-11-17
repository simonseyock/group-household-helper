# 0003 — Offline-first Android app that syncs at home

## Status

Accepted

## Context

The server is only reachable on the home network ([0001](0001-local-server.md)), but a key use case happens away from home: checking the shopping list in the supermarket. The options considered were:

1. an offline-first app that syncs when it reaches the server
2. a VPN back to the home network (WireGuard or Tailscale)
3. exposing the server to the internet (port forward, dynamic DNS, TLS, or a Cloudflare Tunnel)
4. offline-first plus an optional VPN

## Decision

The Android app is **offline-first** (option 1):

- It keeps a local copy of the pot, the open orders and pending receipts.
- Every read and write works against that local copy, with or without a connection.
- Whenever the server is reachable (normally on home Wi-Fi) the app syncs: it pushes local changes and pulls changes from others.
- Remote access (VPN, or exposing the server) is not part of the design for now.

## Rationale

- No network setup for the household beyond running the server.
- The server is never exposed to the internet.
- The app keeps working with poor supermarket reception, which a live-connection design would not.

## Consequences

- **Stale data:** the shopping list in the shop reflects the last sync. Items ordered after the shopper left home won't show up.
- **Concurrent edits:** two members can act on the same data while apart, for example both buying the 2 packages of penne that were ordered. Sync needs a defined conflict strategy. Recording purchases as events ("bought 2 packages of penne, €2.40") instead of overwriting state lets both purchases be kept and makes the pot balance correct by construction. Because the app tracks orders and not stock levels, a double purchase only over-fulfils the order ("at least 2 bought"), which is harmless. The data model and sync design must account for this from the start.
- The UI should show when the app last synced, so members know how current their view is.
- The web UI is online-only and is used at home.
- An optional VPN for live sync can still be added later without changing this design, because the app would simply sync more often.
