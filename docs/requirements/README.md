# Requirements

This folder holds the project's user stories: who wants what, and why. They are written together with the user, in the user's words, and are the starting point of every milestone (see [AGENTS.md](../../AGENTS.md), Milestones).

## Convention

- **One file per topic,** such as `storage.md` or `shopping.md`, not per milestone. A topic's stories can belong to different milestones.
- **Each story has a stable ID** made of the topic's prefix and a number: `STO-1`, `ORD-3`. IDs are never reused or renumbered, so issues, e2e tests and ADRs can refer to a story exactly.
- **Each story** is a heading with its ID and a short title, followed by:
  - **Milestone:** the GitHub milestone it belongs to
  - the story: "As a …, I want …, so that …", with the user's examples (penne, the fridge, Aldi)
  - optional notes that the user stated, such as "anyone can set up places"
- **The milestone's description on GitHub** lists its story IDs and links to these files. The files are the source; the milestone description is the overview.
- **Changes go through a PR,** like `MISSION.md` and the ADRs. Edit a story in place so each file states the current requirement. A story that is dropped stays in its file, marked **Dropped**, so its ID isn't reused.

## Topics

| Prefix | File | Topic |
|---|---|---|
| STO | [storage.md](storage.md) | Storage places and the list of desired items |
| ORD | [ordering.md](ordering.md) | Ordering restocks |
| SHO | [shopping.md](shopping.md) | Shopping trips and ticking off |
| REC | [receipts.md](receipts.md) | Receipt scanning |

How non-functional requirements (offline use, privacy, household size) are captured is still open in #66.
