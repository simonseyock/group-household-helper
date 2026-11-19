# 0009 — Storage: pot transactions as events, plain state for the rest

## Status

Accepted

## Context

The fourth part of #15, after [0006](0006-items-orders-receipts.md)–[0008](0008-pot-cycles-settlement.md): what the server stores as the source of truth, and what the phone does offline ([0003](0003-offline-first-sync.md)). Options: an event log for everything, state tables plus a change log, or a hybrid. Money must be traceable and closed cycles must never change.

## Decision

**Offline is narrow.** Without a connection, the app only shows the cached order list and takes receipt photos. Everything else needs the server, which is the only place where data changes. Photos get their ID on the phone, so a re-sent photo is recognised. Receipts are analysed only on the server, against the current orders.

**Pot transactions are events,** never removed or changed:

- **Two-sided:** from one party to another. A party is a member or a pot. One pot for now, but pots have IDs.
- **Linked to who did it:** a member, or the app. Shares paid into a cash box are one total without members ([0010](0010-settlement.md)).
- **Triggered by actions:** a line matched to an order (green lines by the buyer) or added as a group expense triggers pot → buyer. Settlement shares and transfers are transactions too ([0010](0010-settlement.md)). Bids aren't, because they move no money.
- **Regular payments are assumed:** in bank account mode, the app records member → pot every payment cycle, which can differ from the settlement cycle. Joiners pay from the next payment cycle.
- **Undo by cancelling:** withdrawing a line adds a transaction that cancels the old one. A price fix cancels and adds a new one.
- **Corrections:** closed cycles never change, not even by admins. Later mistakes are balanced out by a free transaction (amount, parties, reason) in the running cycle.

**Balances are derived** from all transactions. Nothing is stored per cycle: a closed cycle stays frozen because its transactions are immutable.

**Settings changes** (pot mode, share mode, cycle lengths, monthly amount) have their own event table, with the admin and time.

**Everything else is plain state,** overwritten without history: desired items, orders, receipts and line states, members (with "joined on" and "left on"), devices, invites.

```
Transaction      from: Party · to: Party · amount · cause · by: Member or app · at · cycle?
Party            Member, Pot or CashBox
SettingsChange   setting · old · new · by: admin · at
```

Code: [`Transaction`](../server/src/main/java/io/github/simonseyock/grouphouseholdhelper/pot/Transaction.java), with [`Party`](../server/src/main/java/io/github/simonseyock/grouphouseholdhelper/pot/Party.java), [`Cause`](../server/src/main/java/io/github/simonseyock/grouphouseholdhelper/pot/Cause.java) and [`Actor`](../server/src/main/java/io/github/simonseyock/grouphouseholdhelper/pot/Actor.java). Amounts are plain `long` cents, split with [`Split`](../server/src/main/java/io/github/simonseyock/grouphouseholdhelper/pot/Split.java).

## Rationale

- **Narrow offline:** nothing to merge, so no conflict rules.
- **Events only for money:** that's where history matters and mistakes cost.
- **Two-sided:** purchases, payments and transfers read the same, and a second pot needs no migration.
- **Cancel instead of edit:** a fixed mistake stays visible.
- **No stored balances:** one source of truth. A household's transactions are few enough to sum every time.

## Consequences

- Most of 0003's sync design falls away: a read-only order cache and a photo queue remain.
- Without per-account history, tamper invalidation is replaced by blocking an account and fixing data by hand ([0007](0007-members-devices-admins.md), #50).
- Not every member may see every transaction ([0010](0010-settlement.md)).
- The `orders` table stays plain state, reshaped as in 0006.
- **Still open:** money, IDs and timestamps, the event table schema and event format changes.

## Changelog

- 2026-11-19: Sketch links to the code; the cash box is a party; cancelling is a cause instead of a separate field. (#PR)
