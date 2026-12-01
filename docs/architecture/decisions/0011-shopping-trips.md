# 0011 — Domain model: shopping trips and ticks

## Status

Accepted

## Context

From the milestone 1 user stories (SHO-1–3, SHO-5, SHO-7 in [requirements/shopping.md](../../requirements/shopping.md)) and [MISSION.md](../../../MISSION.md): members tick off items in the shop, several at the same time, and a shopping trip must finish without anyone having to remember it. Builds on the orders of [0006](0006-items-orders-receipts.md). Ticks carry no money: the pot is only charged through receipts, and only if the buyer wants that.

## Decision

**Shopping trips:** a member starts a trip, which is kept afterwards so receipts can be linked to it. Several trips can run at once, all on the same shopping list. A trip finishes when the shopper:

- confirms the whole list, which ticks every open order
- scans a receipt
- or automatically, 30 minutes after its last tick (only if it has ticks)

Open trips aren't counted in a cycle. One still open when a cycle closes counts in the next.

**Ticks:** a tick links a trip to an order and fulfils it right away, so the item shows as *just bought* to everyone.

**Undo:** any tick can be undone, on its own or all of a trip's ticks together, at any time (a failed payment, a mistake). Undoing puts everything back: the order is open again with its amount and no longer *just bought*. If the item has been ordered again in the meantime, the amounts are added to that one open order (×2 undone + ×1 ordered again → ×3). A trip whose ticks are all undone is deleted.

**Anonymity:** the app stores who started a trip and who ticked, for the receipt reminder and the automatic finish, but never shows it to other members (#75).

```
ShoppingTrip  member · started at · status (running / finished)
              · finished by (confirmed list / receipt / automatically)? · finished at?
Tick          trip · order · amount · ticked at
Receipt       (added) trip?
```

## Rationale

- **Ticking is optional:** a tick tells everyone at once what's bought, so nobody else buys it. A shopper with full hands can skip it and confirm or scan later.
- **Ticks fulfil right away:** others see the change while the shopper is still in the shop.
- **Undo puts everything back, forever:** ticks carry no money, so undoing one never touches the pot or a closed cycle.
- **Adding amounts on undo:** keeps one open order per item (0006), and the amount shown is the whole need.
- **Trips are kept, empty ones aren't:** a receipt scanned later finds its trip. A trip with nothing in it has nothing to link.
- **Automatic finish after the last tick:** the shopper leaves the shop and does nothing more.

## Consequences

- The automatic finish depends on time, so the server's clock must be adjustable in tests (#76).
- A tick stores the amount it fulfilled, so an undo can restore it.
- Offline ticking (SHO-6, #74) will need conflict rules when two offline phones tick the same order.
- The receipt reminder after a trip needs notifications (milestone 6).
