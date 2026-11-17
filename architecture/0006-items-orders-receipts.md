# 0006 — Domain model: desired items, orders and receipts

## Status

Proposed — pending user review

## Context

Issue #15 designs the domain model before more features build on the first orders slice (#6, #7). This ADR covers the first concept worked out in that discussion, **Item**, plus the orders and receipts it connects. Members, the pot and storage (event log or state tables) come in later ADRs. This ADR describes concepts and their relations, not database tables or sync.

Forces, from [MISSION.md](../MISSION.md):

- **Households of 5 to 25 people,** where many members order and shop independently.
- **Seamless recording:** after shopping, people want to get on with their day. Every decision the app asks for must be valuable, and the app never asks for something it already knows.
- **Buyers pay with their own money,** and accounts are balanced per cycle. A receipt can mix household and private purchases.
- **Offline:** the Android app works offline ([0003](0003-offline-first-sync.md)). Shopping often happens on foot or by bike.

## Decision

### Desired items

- The household keeps a list of **desired items**: things it wants regularly. Anyone can edit the list for now.
- A desired item has a name, optional details and an optional **count** (for example 2). The count prefills the amount when someone orders the item, and can be changed in the order. Counts and amounts are plain numbers of the item ("2" means two of whatever the item is). There are no units for now.
- A desired item can be broad or specific. "Penne" means any penne. "Barilla Penne 500g from Lidl" is specific. Buying "Barilla Penne 500g" fulfils "Penne".

### Orders

- An order refers to a **desired item** (a recurring order) or to **free text** (a one-time order).
- An order has an amount and a status: open, fulfilled or closed by hand.
- Orders can be closed by hand. The app doesn't try to work out substitutes (for example fusilli for penne).
- There is **no ticking off in the shop.** In the shop the app is only for reading the list of open orders.

### Receipts

- The buyer takes a photo of the receipt. Taking the photo always works offline. Analysing it on the phone is nice to have, and analysing it on the server is allowed.
- A receipt has the photo, the buyer, when it was taken, and a status: **captured** (not analysed yet) or **analysed**. Once analysed, it also has the area of the line-item list on the photo and its lines.
- A **receipt line** has its text, price, quantity, its position on the photo, and a state:
  - **imported** (green tick): it clearly matches an open order, and it closes that order on its own
  - **unclear** (blue question mark): anything else, including items bought regularly but not ordered. It is **not charged to the pot** until someone resolves it, because it may be a private purchase.
  - **dismissed:** not for the pot (a private purchase)
  - **assigned to an order:** a person linked it to an open order, which closes the order
  - **group expense:** a person marked it as a household expense without an order. It is charged to the pot and closes nothing.
- A line can fulfil at most one order.

### Matching and learning

- **A person confirms every match the app isn't sure of.** How the app suggests matches (from history, categories or an ML model) is pluggable and can change without changing these concepts.
- **The app learns receipt texts through orders:** when a line fulfils an order for a desired item, the app remembers that text for that item.
- **Nothing else is learned.** One-time orders have no desired item, so they teach nothing. Repeated group expenses without an order stay blue every time. Anyone who wants something recognised adds it to the desired items list and orders it.

### Sketch

```
DesiredItem   name · details? · count? (prefills the order amount)
Order         DesiredItem or free text · amount · status (open / fulfilled / closed by hand)
Receipt       photo · buyer · taken at · status (captured / analysed) · list area · lines
ReceiptLine   text · price · quantity · position on the photo
              state (imported / unclear / dismissed / assigned to order / group expense)
              fulfils: Order?
```

## Rationale

- **Count on the desired item:** the usual amount is known in advance, so ordering stays a single tap in the common case.
- **Desired items plus free text:** recurring needs come from a shared list, so ten people don't type ten spellings of "Penne". One-time needs still don't require editing the list first.
- **Broad items, matched by people:** "any penne" is what the household means. A rule-based matcher can't reliably tell that `BARILLA PENNE RIG. 500G` fulfils "Penne" but a private pack of fusilli doesn't. Because a person confirms, a rough suggestion method is good enough, and it can be swapped later.
- **No ticking off in the shop:** the shop is busy and the shopper's hands are full. A tick would only sync at home anyway (offline, [0003](0003-offline-first-sync.md)), so it wouldn't stop a second shopper from buying the same thing. The buyer scans the receipt to get their money back, so the receipt already carries the information.
- **Clear matches close orders on their own:** a decision the app can make reliably isn't asked. A wrong close is harmless: someone re-orders or the order is simply over-fulfilled.
- **Unclear lines never charged on a guess:** receipts mix private and household purchases, and the buyer is reimbursed from the pot. A wrong guess costs real money, so this decision is worth asking for.
- **Learning only through orders:** the behaviour stays predictable. Every green line traces back to an order someone created.

## Consequences

- **Analysis must work on a stale copy of the orders,** when it runs on the phone. Two buyers can close the same order offline. That's harmless (it's over-fulfilled). An order created after the buyer left home doesn't match, so its line stays blue.
- **Receipt recognition needs its own ADR** (as [0004](0004-tech-stack.md) already says). It must find the line-item area and each line's position on the photo for the crop and the marks in the receipt flow.
- **Unresolved lines matter at balancing.** Members with many unresolved lines are notified one or two weeks before a cycle is balanced (MISSION.md). What happens to lines still unresolved at balancing is open, and belongs to the pot ADR.
- **Regular unordered purchases cost a tap each time** (for example weekly bananas), unless someone adds them to the desired items list.
- **The current `orders` table changes:** it has free-text `item` only, and no link to desired items or receipt lines. Migrating it is part of implementing this ADR.
- **Units may come later** (for example kg or litres). Counts and amounts are plain numbers now, so adding a unit later means a new optional field, with "no unit" meaning "pieces of the item" as today.
- **Open for later ADRs:** members (identity, joining and leaving, shares), the pot and balancing cycles, and how all of this is stored and synced (event log or state tables).
