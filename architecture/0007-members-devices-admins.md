# 0007 — Domain model: members, devices and admins

## Status

Accepted

The bidding-time point under **Shares** (start or end of a cycle) is superseded by [0008](0008-pot-cycles-settlement.md): solidary bidding happens only at the end.

## Context

The second concept from #15: who uses the app, how they join, log in and leave, and who can do what. Households of 5 to 25 people change over time ([MISSION.md](../MISSION.md)), login must not add friction, and every purchase and payment belongs to a member. The server is local ([0001](0001-local-server.md)), the app works offline ([0003](0003-offline-first-sync.md)), and members without Android use the web UI on their phones.

## Decision

- **Trust:** anyone physically at the space may do all basic tasks. No PINs or passwords for ordinary members.
- **Joining:** any member can show an invite QR code. Invites expire and work in any browser. Each account records who invited it.
- **Devices:** an account is bound to the device that scanned the invite. A member can have several devices. A browser is linked by scanning its QR code with an already-bound device. The web UI is mobile first and used at home only.
- **Admins:** the person who sets up the server is the first admin. Admins can appoint more. They have a password, used only to confirm admin actions. Only admins can show a backup link for a new device, invalidate a tampered account's actions from a point in time (and re-enable it), remove members, and change household settings (pot mode, cycle length, share mode and its bidding time).
- **Leaving:** a leaver stays until the current cycle ends and settles with everyone. Then their name is replaced by a number ("Member 7"). Their amounts stay.
- **Shares:** equal or solidary. With solidary shares, members bid what they put in, in rounds until it fits, at the **start** of a cycle (planned amounts) or at the **end** (actual expenses), as the household chooses. The bidding itself belongs to the pot ADR.
- **One server, one household:** there's no household entity. A house with several flats runs one instance per flat.

```
Member   name (a number after leaving) · invited by: Member? · admin? (with password) · devices
Device   member · kind (app / browser) · bound at · bound via (invite / device / backup link)
Invite   created by: Member · expires at
```

## Rationale

- **Device binding:** nothing to remember or type. Scanning is one action.
- **Trusting presence:** members know each other and share a space. Tampering is handled afterwards by invalidation, not up front with passwords.
- **Recording inviters:** cheap, and it traces unwanted accounts.
- **Admin passwords:** one extra check for actions that remove people or rewrite history.
- **Leaving at cycle end:** settlement is per cycle anyway. The number protects the leaver's privacy and keeps the history correct.
- **One server per household:** no multi-tenancy ([0001](0001-local-server.md)).

## Consequences

- A member who loses their only device needs an admin.
- Invalidation needs to know which account changed what, and when. That's a requirement for the storage ADR.
- The web UI needs a QR camera flow for joining.
- Admin passwords are stored hashed, and admin actions need a confirmation step.
- The install guide shows how to run one instance per flat (own Compose project name and port).
- **Future goals:** settling right away when leaving; cloud instances (would need real authentication and their own ADR); a minimal iOS client that syncs on home Wi-Fi.
- **Skipped for now:** member PINs, and sleep mode for long-unsynced devices.

## Changelog

- 2026-11-18: Distilled to about half the length. No decision changed. (#40)
