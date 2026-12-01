# 0009 — Storage: pot bookings as events, plain state for the rest

## Status

Accepted

## Context

The fourth part of #15, after [0006](0006-items-orders-receipts.md)–[0008](0008-pot-cycles-settlement.md): what the server stores as the source of truth, and what the phone does offline ([0003](0003-offline-first-sync.md)). Options: an event log for everything, state tables plus a change log, or a hybrid. Money must be traceable and closed cycles must never change.

## Decision

**Offline is narrow.** Without a connection, the app only shows the cached order list and takes receipt photos. Everything else needs the server, which is the only place where data changes. Photos get their ID on the phone, so a re-sent photo is recognised. Receipts are analysed only on the server, against the current orders.

**Pot bookings are events,** never removed or changed. A booking records a change in what parties owe each other, whether or not money changes hands at that moment. A purchase is first only a difference: the buyer is out of pocket until settlement balances it.

- **Two-sided:** value goes from one party to another. A party is a member, a pot or the cash box. One pot for now, but pots have IDs. Sending value via a booking raises the sender's balance, and receiving lowers it. A member's balance is what they sent minus what they received: positive means the household owes them.
- **Linked to who did it:** a member, or the app. Shares paid into a cash box are one total without members ([0010](0010-settlement.md)).
- **Triggered by actions:** a line matched to an order (green lines by the buyer) or added as a group expense triggers buyer → pot: the buyer gave the household that amount. Settlement shares, reimbursements and transfers are bookings too ([0010](0010-settlement.md)). Bids aren't, because they move no money.
- **Regular payments are assumed:** in bank account mode, the app records member → pot every payment cycle, which can differ from the settlement cycle. Joiners pay from the next payment cycle.
- **Undo by cancelling:** withdrawing a line adds a booking that cancels the old one. A price fix cancels and adds a new one.
- **Corrections:** closed cycles never change, not even by admins. Later mistakes are balanced out by a free booking (amount, parties, reason) in the running cycle.

**Balances are derived** from all bookings. Nothing is stored per cycle: a closed cycle stays frozen because its bookings are immutable.

**Settings changes** (pot mode, share mode, cycle lengths, monthly amount) have their own event table, with the admin and time.

**Everything else is plain state,** overwritten without history: desired items, orders, receipts and line states, members (with "joined on" and "left on"), devices, invites.

```
Booking          from: Party · to: Party · amount · cause · by: Member or app · at · cycle?
Party            Member, Pot or CashBox
SettingsChange   setting · old · new · by: admin · at
```

Code: [`Booking`](../../../server/src/main/java/io/github/simonseyock/grouphouseholdhelper/pot/Booking.java), with [`Party`](../../../server/src/main/java/io/github/simonseyock/grouphouseholdhelper/pot/Party.java), [`Cause`](../../../server/src/main/java/io/github/simonseyock/grouphouseholdhelper/pot/Cause.java) and [`Actor`](../../../server/src/main/java/io/github/simonseyock/grouphouseholdhelper/pot/Actor.java). Amounts are plain `long` cents, split with [`Split`](../../../server/src/main/java/io/github/simonseyock/grouphouseholdhelper/pot/Split.java).

## Rationale

- **Narrow offline:** nothing to merge, so no conflict rules.
- **Events only for money:** that's where history matters and mistakes cost.
- **Bookings, not transactions:** a purchase moves no money between members or the pot, but it changes what the household owes the buyer. A booking records exactly that, and payments and transfers are bookings too.
- **Two-sided:** purchases, payments and transfers read the same, and a second pot needs no migration.
- **Cancel instead of edit:** a fixed mistake stays visible.
- **No stored balances:** one source of truth. A household's bookings are few enough to sum every time.

## Consequences

- Most of 0003's sync design falls away: a read-only order cache and a photo queue remain.
- Without per-account history, tamper invalidation is replaced by blocking an account and fixing data by hand ([0007](0007-members-devices-admins.md), #50).
- Not every member may see every booking ([0010](0010-settlement.md)).
- The `orders` table stays plain state, reshaped as in 0006.
- **Still open:** money, IDs and timestamps, the event table schema and event format changes.

## Changelog

- 2026-11-19: Sketch links to the code; the cash box is a party; cancelling is a cause instead of a separate field. (#57)
- 2026-11-19: Transactions are now bookings: a purchase is recorded as a difference (buyer → pot), not as money moving from the pot to the buyer. (#57)
