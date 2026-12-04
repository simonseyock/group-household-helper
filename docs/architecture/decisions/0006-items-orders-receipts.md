# 0006 — Domain model: storage, orders and receipts

## Status

Accepted

## Context

The first concept from the #15 design discussion: items, and the orders and receipts they connect. Concepts and relations only, not tables or sync. Forces from [MISSION.md](../../../MISSION.md) and the user stories in [requirements/](../../requirements/): households of 5 to 25 people ordering and shopping independently, seamless recording (only ask what's worth asking, never what's known), buyers paying with their own money from receipts that mix household and private items, and offline use ([0003](0003-offline-first-sync.md)).

## Decision

**Storage places:** anyone can create, rename and delete them (shelf, fridge). When a place is deleted, the person deleting it decides what happens to its items: move them to another place, delete them, or leave them without a place.

**Desired items:** a household list of things it wants regularly, editable by anyone. Each has a unique name (ignoring case), optional details, an optional target amount (a whole number) and at most one place. The target amount is only a guide and plays no part in ordering. Deleting an item keeps its open order. Amounts are plain numbers, without units for now. Items can be broad ("Penne") or specific ("Barilla Penne 500g from Lidl"), and a specific purchase fulfils a broad item.

**Orders:** refer to a desired item (recurring) or free text (one-time), with an amount and a status: open, fulfilled or closed by hand. An item has at most one open order. Ordering an item that's already ordered, or tapping it again, raises that order's amount. Each item shows whether it's ordered and how many, and an item whose order was fulfilled today (until midnight, household local time) shows as *just bought*. The app doesn't work out substitutes.

**Shopping trips and ticks:** see [0011](0011-shopping-trips.md). A tick fulfils an order like a receipt line does.

**Receipts:** the buyer photographs the receipt, which always works offline. A receipt can be linked to a shopping trip. Analysis may run on the phone or the server. A receipt is **captured** or **analysed**. Once analysed, it has the area of its line-item list and its lines. A **line** has text, price, quantity, position on the photo, and a state:

- **imported** (green): clearly matches an open order and closes it
- **unclear** (blue): anything else. Not charged to the pot until resolved, because it may be private.
- **dismissed:** private
- **assigned to an order:** linked by a person, which closes the order
- **group expense:** charged to the pot without an order

A line fulfils at most one order.

**Matching:** a person confirms every match the app isn't sure of. The suggestion method is pluggable. The app learns receipt texts only when a line fulfils an order for a desired item. Nothing else is learned.

```
StoragePlace  name
DesiredItem   name (unique) · details? · target amount? · place?
Order         DesiredItem or free text · amount · status (open / fulfilled / closed by hand) · fulfilled at?
Receipt       photo · buyer · taken at · trip? · status (captured / analysed) · list area · lines
ReceiptLine   text · price · quantity · position · state · fulfils: Order?
```

## Rationale

- **One open order per item:** no duplicate orders, and the amount shown on the item is the whole need.
- **Places are optional on an item:** deleting a place never forces a decision about every item in it.
- **People confirm receipt matches:** no rule can tell a household pack of penne from a private one, so rough suggestions are enough.
- **Clear matches close orders automatically:** a wrong close is harmless (re-order or over-fulfil).
- **Unclear lines aren't charged on a guess:** a wrong guess costs real money.
- **Learning only through orders:** every green line traces back to an order someone created.

## Consequences

- *Just bought* needs the household's time zone.
- On-phone analysis matches against a stale copy of the orders. Double closes are harmless, and orders created after leaving home stay blue.
- Receipt recognition needs its own ADR. It must find the list area and line positions.
- Unresolved lines at balancing belong to the pot ADR.
- Regular unordered purchases cost a tap each time unless added to the list.
- The current free-text `orders` table must be migrated.
- Units can be added later as an optional field.

## Changelog

- 2026-11-18: Distilled to about half the length. No decision changed. (#40)
- 2026-12-01: Storage places. One open order per item; tapping again raises it, and items show *ordered ×n* and *just bought* (was: the count on the item prefills the order, ordering is one tap). Ticking off in the shop moves to 0011 (was: no ticking off in the shop). Receipts can be linked to a trip. (#43)
- 2026-12-04: Item names are unique, the target amount is optional, and deleting an item keeps its open order. (#99)
