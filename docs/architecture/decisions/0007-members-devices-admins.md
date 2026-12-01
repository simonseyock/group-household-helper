# 0007 — Domain model: members, devices and admins

## Status

Accepted

## Context

The second concept from #15: who uses the app, how they join, log in and leave, and who can do what. Households of 5 to 25 people change over time ([MISSION.md](../../../MISSION.md)), login must not add friction, and every purchase and payment belongs to a member. The server is local ([0001](0001-local-server.md)), the app works offline ([0003](0003-offline-first-sync.md)), and members without Android use the web UI on their phones.

## Decision

- **Trust:** anyone physically at the space may do all basic tasks. No PINs or passwords for ordinary members.
- **Joining:** any member can show an invite QR code. Invites expire and work in any browser. Each account records who invited it.
- **Devices:** an account is bound to the device that scanned the invite. A member can have several devices. A browser is linked by scanning its QR code with an already-bound device. The web UI is mobile first and used at home only.
- **Admins:** the person who sets up the server is the first admin. Admins can appoint more. They have a password, used only to confirm admin actions. Only admins can show a backup link for a new device, block an account (and re-enable it), fix data by hand, remove members, and change household settings (pot mode, cycle length, share mode).
- **Leaving:** a leaver stays until the current cycle ends and settles with everyone. Then their name is replaced by a number ("Member 7"). Their amounts stay.
- **Shares:** equal or solidary. With solidary shares, members bid what they put in, in rounds until it fits, at the end of a cycle. Details in [0008](0008-pot-cycles-settlement.md).
- **One server, one household:** there's no household entity. A house with several flats runs one instance per flat.

```
Member   name (a number after leaving) · invited by: Member? · admin? (with password) · devices
Device   member · kind (app / browser) · bound at · bound via (invite / device / backup link)
Invite   created by: Member · expires at
```

## Rationale

- **Device binding:** nothing to remember or type. Scanning is one action.
- **Trusting presence:** members know each other and share a space. Tampering is handled afterwards by blocking and fixing, not up front with passwords. A stolen phone is unlikely to be misused: the thief would have to know the app and can't easily get money out.
- **Recording inviters:** cheap, and it traces unwanted accounts.
- **Admin passwords:** one extra check for actions that remove people or change data.
- **Leaving at cycle end:** settlement is per cycle anyway. The number protects the leaver's privacy and keeps the history correct.
- **One server per household:** no multi-tenancy ([0001](0001-local-server.md)).

## Consequences

- A member who loses their only device needs an admin.
- Fixing data by hand is its own component (milestone 7, #50). Pot fixes are bookings ([0009](0009-storage-pot-events.md)).
- The web UI needs a QR camera flow for joining.
- Admin passwords are stored hashed, and admin actions need a confirmation step.
- The install guide shows how to run one instance per flat (own Compose project name and port).
- **Future goals:** settling right away when leaving; cloud instances (would need real authentication and their own ADR); a minimal iOS client that syncs on home Wi-Fi.
- **Skipped for now:** member PINs, and sleep mode for long-unsynced devices.

## Changelog

- 2026-11-18: Distilled to about half the length. No decision changed. (#40)
- 2026-11-18: Solidary bidding happens only at the end of a cycle (was: start or end, as the household chooses). See 0008. (#39)
- 2026-11-19: Admins block an account and fix data by hand (was: invalidate a tampered account's actions from a point in time). See 0009. (#52)
- 2026-11-19: Pot fixes and payments are bookings (was: transactions). See 0009. (#57)
