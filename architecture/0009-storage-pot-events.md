# 0009 — Storage: pot transactions as events, plain state for the rest

## Status

Proposed — pending user review

## Context

The fourth part of #15, after [0006](0006-items-orders-receipts.md)–[0008](0008-pot-cycles-settlement.md): what the server stores as the source of truth, and what the phone does offline ([0003](0003-offline-first-sync.md)). Options: an event log for everything, state tables plus a change log, or a hybrid. Money must be traceable and closed cycles must never change.

## Decision

**Offline is narrow.** Without a connection, the app only shows the cached order list and takes receipt photos. Everything else needs the server, which is the only place where data changes. Photos get their ID on the phone, so a re-sent photo is recognised. Receipts are analysed only on the server, against the current orders.

**Pot transactions are events,** never removed or changed:

- **Two-sided:** from one party to another. A party is a member or a pot. One pot for now, but pots have IDs.
- **Linked to who did it:** a member, or the app.
- **Triggered by actions:** a line matched to an order (green lines by the buyer) or added as a group expense triggers pot → buyer. Settlement transfers, confirmations and bids are transactions too.
- **Regular payments are assumed:** in bank account mode, the app records member → pot every payment cycle, which can differ from the settlement cycle. Joiners pay from the next payment cycle.
- **Undo by cancelling:** withdrawing a line adds a transaction that cancels the old one. A price fix cancels and adds a new one.
- **Corrections:** closed cycles never change, not even by admins. Later mistakes are balanced out by a free transaction (amount, parties, reason) in the running cycle.

**Balances are derived.** A closing cycle stores every party's balance as a fixed point. A current balance is the last fixed point plus the transactions since.

**Settings changes** (pot mode, share mode, cycle lengths, monthly amount) have their own event table, with the admin and time.

**Everything else is plain state,** overwritten without history: desired items, orders, receipts and line states, members (with "joined on" and "left on"), devices, invites.

```
Transaction      from: Party · to: Party · amount · cause · by: Member or app · at · cycle · cancels?
Party            Member or Pot
SettingsChange   setting · old · new · by: admin · at
Cycle (added)    balances per party at closing
```

## Rationale

- **Narrow offline:** nothing to merge, so no conflict rules.
- **Events only for money:** that's where history matters and mistakes cost.
- **Two-sided:** purchases, payments and transfers read the same, and a second pot needs no migration.
- **Cancel instead of edit:** a fixed mistake stays visible.
- **Fixed points:** settled numbers stay settled, and sums don't start from the first transaction.

## Consequences

- Most of 0003's sync design falls away: a read-only order cache and a photo queue remain.
- Without per-account history, tamper invalidation is replaced by blocking an account and fixing data by hand ([0007](0007-members-devices-admins.md), #50).
- The `orders` table stays plain state, reshaped as in 0006.
- **Still open:** money, IDs and timestamps, the event table schema and event format changes.
