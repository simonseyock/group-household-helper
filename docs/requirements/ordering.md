# Ordering

## ORD-1 · Search and order several items

**Milestone:** 1. Storage and shopping

As a member who notices while cooking that several things are running low (penne, soy cream, onions), I want to search for the items and order a restock for all of them, so that they get bought.

- An order that stays open for a long time (soy cream) needs nothing special.

## ORD-2 · Order by storage place

**Milestone:** 1. Storage and shopping

As a member standing at the shelf or the fridge, I want to choose that place in the app and pick what's low there (penne on the shelf, mushrooms in the fridge), so that I can order without searching or typing.

## ORD-3 · See that an item is already ordered

**Milestone:** 1. Storage and shopping

As a member about to order an item (penne), I want to see easily on the item whether it's already ordered and how many (penne, ordered ×2), so that it isn't ordered twice by accident.

- Tapping an item that's already ordered raises the amount, the same as tapping again in ORD-4.
- *Ordered ×n* shows only in the Order sub-app, not in Storage.
- Replaces the earlier version, where the app silently created no second order.

## ORD-4 · Order more by tapping again

**Milestone:** 1. Storage and shopping

As a member who has just ordered an item, I want to order it a second or third time by tapping it again, without searching for it or choosing its place again, so that ordering two or three is as quick as ordering one.

- Works the same whether the item was found by search or by choosing its place.

- Replaces the earlier idea of one-tap ordering, which is not feasible.

## ORD-5 · See that an item was just bought

**Milestone:** 1. Storage and shopping

As a member about to order, I want an item that was bought today to show as "just bought" until the end of the day, so that I don't order it again while it's still on its way back from the supermarket.

- *Just bought* shows only in the Order sub-app, not in Storage.
- The end of the day is midnight in the household's local time.
- Bought means any way an item counts as bought: ticked off, a confirmed list, or (later) a scanned receipt.
