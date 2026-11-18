# 0002 — Android app plus server-hosted web UI

## Status

Accepted

## Context

Receipt scanning and shopping are phone tasks. Some members don't use Android, and some tasks are easier on a large screen.

## Decision

- An **Android app** is the primary client.
- The local server also serves a **web UI** for everyone else.
- No native iOS app for now.

## Rationale

Android covers the camera-heavy, on-the-go tasks. A web UI on the household server ([0001](0001-local-server.md)) reaches every other device without a second native app.

## Consequences

- One API serves both clients equally. The client stack is decided in [0004](0004-tech-stack.md).
- iOS users depend on the web UI and whatever a mobile browser supports.

## Changelog

- 2026-11-18: Distilled to about half the length. No decision changed. (#PR)
