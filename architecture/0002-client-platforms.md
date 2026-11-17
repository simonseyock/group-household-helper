# 0002 — Android app plus server-hosted web UI

## Status

Accepted

## Context

Members of a household use different devices. Receipt scanning and checking the shopping list in a supermarket are phone tasks. Some members may not use Android, and some tasks (reviewing spending, setting storage targets) are comfortable on a larger screen.

## Decision

- An **Android app** is the primary client, especially for scanning receipts and shopping.
- The local server also serves a **web UI**, so members without Android, or at a desk, can take part.
- A native iOS app is out of scope for now.

## Rationale

- Android covers the camera-heavy, on-the-go use cases.
- A web UI served by the household's own server reaches every other device without a second native app, and it runs on the same household server ([0001](0001-local-server.md)).

## Consequences

- There are two client codebases (Android and web) unless a shared or cross-platform approach is chosen. The technology stack is a separate, later decision.
- The server's API has to serve both clients equally.
- iOS users depend on the web UI, which may limit features like receipt scanning to whatever a mobile browser supports.
