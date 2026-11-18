# 0006 — Domain model: desired items, orders and receipts

## Status

Accepted

## Context

The first concept from the #15 design discussion: items, and the orders and receipts they connect. Concepts and relations only, not tables or sync. Forces from [MISSION.md](../MISSION.md): households of 5 to 25 people ordering and shopping independently, seamless recording (only ask what's worth asking, never what's known), buyers paying with their own money from receipts that mix household and private items, and offline use ([0003](0003-offline-first-sync.md)).

## Decision

**Desired items:** a household list of things it wants regularly, editable by anyone. Each has a name, optional details and an optional count that prefills the order amount. Amounts are plain numbers, without units for now. Items can be broad ("Penne") or specific ("Barilla Penne 500g from Lidl"), and a specific purchase fulfils a broad item.

**Orders:** refer to a desired item (recurring) or free text (one-time). They have an amount and a status: open, fulfilled or closed by hand. The app doesn't work out substitutes. There's no ticking off in the shop: there, the app only shows open orders.

**Receipts:** the buyer photographs the receipt, which always works offline. Analysis may run on the phone or the server. A receipt is **captured** or **analysed**. Once analysed, it has the area of its line-item list and its lines. A **line** has text, price, quantity, position on the photo, and a state:

- **imported** (green): clearly matches an open order and closes it
- **unclear** (blue): anything else. Not charged to the pot until resolved, because it may be private.
- **dismissed:** private
- **assigned to an order:** linked by a person, which closes the order
- **group expense:** charged to the pot without an order

A line fulfils at most one order.

**Matching:** a person confirms every match the app isn't sure of. The suggestion method is pluggable. The app learns receipt texts only when a line fulfils an order for a desired item. Nothing else is learned.

```
DesiredItem   name · details? · count?
Order         DesiredItem or free text · amount · status (open / fulfilled / closed by hand)
Receipt       photo · buyer · taken at · status (captured / analysed) · list area · lines
ReceiptLine   text · price · quantity · position · state · fulfils: Order?
```

## Rationale

- **Count on the item:** ordering is one tap in the usual case.
- **Shared list plus free text:** no ten spellings of "Penne", and one-time needs don't require editing the list.
- **People confirm matches:** no rule can tell a household pack of penne from a private one, so rough suggestions are enough.
- **No ticking off in the shop:** hands are full, and a tick would only sync at home anyway. The receipt already carries the information.
- **Clear matches close orders automatically:** a wrong close is harmless (re-order or over-fulfil).
- **Unclear lines aren't charged on a guess:** a wrong guess costs real money.
- **Learning only through orders:** every green line traces back to an order someone created.

## Consequences

- On-phone analysis matches against a stale copy of the orders. Double closes are harmless, and orders created after leaving home stay blue.
- Receipt recognition needs its own ADR. It must find the list area and line positions.
- Unresolved lines at balancing belong to the pot ADR.
- Regular unordered purchases cost a tap each time unless added to the list.
- The current free-text `orders` table must be migrated.
- Units can be added later as an optional field.

## Changelog

- 2026-11-18: Distilled to about half the length. No decision changed. (#40)
