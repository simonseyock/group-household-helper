# 0007 — Domain model: members, devices and admins

## Status

Accepted

The bidding-time point under **Shares** (start or end of a cycle) is superseded by [0008](0008-pot-cycles-settlement.md): solidary bidding happens only at the end.

## Context

The second concept from the #15 design discussion (after items, orders and receipts in 0006): **who** uses the app, how they join, log in and leave, and who can do what.

Forces:

- **Households of 5 to 25 people** that change over time: people move in and out ([MISSION.md](../MISSION.md)).
- **Seamless use:** logging in must not add friction to everyday tasks.
- **Money:** every purchase and payment belongs to a member, and buyers are reimbursed from the pot. "Who recorded this?" matters.
- **Local server** on the home network ([0001](0001-local-server.md)). The Android app works offline ([0003](0003-offline-first-sync.md)). The web UI is used at home, and members without Android use it on their phones.

## Decision

### Trust

- **Anyone physically at the space is trusted to do all basic tasks.** There are no PINs and no passwords for ordinary members.

### Joining

- **Any member can invite.** Their device shows a QR code. Scanning it creates a new account.
- **Invites expire.**
- **The invite works in any browser,** so members with an iPhone (or no Android) can join through the web UI.
- **Each account records which account invited it.**

### Devices and login

- **An account lives on its devices.** Joining binds the account to the device that scanned the invite.
- **A member can have several devices** (the Android app, browsers).
- **Linking a browser:** the web UI shows a QR code, and one of the member's bound devices scans it. The browser is then bound to the same account.
- **The web UI is mobile first,** and used at home only (online, as in [0003](0003-offline-first-sync.md)).

### Admins

- **The first admin is whoever sets up the server.** Admins can make other members admins, and there can be several.
- **Admins have a password,** used only to confirm admin actions. Their normal use stays passwordless.
- **Only admins can:**
  - show a **backup link** that binds an existing account to a new device, for example after a lost phone
  - **invalidate a tampered account's actions** from a chosen point in time, and re-enable the account with a QR code
  - **remove members**
  - change **household settings:** the pot mode, the cycle length, and the share mode with its bidding time (see below)

### Leaving

- **A member who leaves stays in the current cycle until it ends,** and settles with everyone else.
- **Afterwards, their name is replaced by a number** (for example "Member 7"). Their amounts stay, so the pot remains correct.

### Shares

- **Household setting:** shares are **equal** or **solidary**.
- **Solidary:** members bid how much they put in, in rounds until it fits. The household chooses whether the bidding happens at the **start** of a cycle (planned amounts) or at the **end** (once the actual expenses are known).
- The bidding itself belongs to the pot ADR.

### One server, one household

- **A server serves exactly one household.** There is no household entity in the data model: the server is the household.
- **A house with several flats runs one server instance per flat.**

### Sketch

```
Member   name (replaced by a number after leaving) · invited by: Member? · admin? (with password) · devices
Device   member · kind (app / browser) · bound at · bound via (invite / device / backup link)
Invite   created by: Member · expires at
```

`invited by` is empty only for the first admin.

## Rationale

- **Device binding instead of passwords:** nothing to remember or type for everyday use, which keeps to the seamless principle. Scanning a code is one action.
- **Trusting physical presence:** a household is a group of people who know each other and share a space. PINs or passwords for every member would add friction to protect against a rare risk. Tampering is handled after the fact instead, by invalidating the account's actions.
- **Recording who invited whom:** cheap, and it helps trace an unwanted account back to its origin.
- **Admins with passwords for the rare, powerful actions:** these actions can remove people or rewrite history, so they get one extra check. Admins are trusted members, not a separate class of users.
- **Leaving at the end of the cycle:** settlement already happens per cycle, so a leaver needs no special calculation. Settling right away is a future goal.
- **A number instead of the name:** a former member's privacy is protected, and the pot history stays complete and correct.
- **One server per household:** no multi-tenancy, which keeps the model and the server simple ([0001](0001-local-server.md)). Several flats can still share hardware by running several instances.

## Consequences

- **Lost devices need an admin.** If a member loses their only device, an admin has to show them a backup link. A household with no reachable admin can't recover accounts.
- **Invalidation needs history.** Undoing an account's actions from a point in time requires knowing which changes each account made, and when. That's a requirement for the storage ADR (event log or state tables).
- **The web UI needs a camera flow for QR codes** in the mobile browser, for joining.
- **Admin passwords** have to be stored safely (hashed) on the server, and admin actions need a confirmation step in both clients.
- **Installation:** the install guide should show how to run several instances side by side (one per flat), each with its own Compose project name and port.
- **Future goals,** not worked towards now:
  - **Settling right away when leaving.**
  - **Instances running in the cloud.** The primary goal remains a local server ([0001](0001-local-server.md)). A cloud instance would break the trust rule above (physical presence can't be assumed), and the web UI would no longer be limited to home. It would need its own ADR, with real authentication.
  - **A minimal iOS client** that only shows the lists and keeps them synced while on the home Wi-Fi.
- **Skipped for now:** a PIN for members, and a sleep mode for devices that haven't reached the server for a long time.
