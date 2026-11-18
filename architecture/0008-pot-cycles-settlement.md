# 0008 — Domain model: pot, cycles and settlement

## Status

Proposed — pending user review

Supersedes the bidding-time point of [0007](0007-members-devices-admins.md) (solidary bidding at the start or the end of a cycle): bidding now happens only at the end.

## Context

The third concept from the #15 design discussion, after items, orders and receipts ([0006](0006-items-orders-receipts.md)) and members ([0007](0007-members-devices-admins.md)): how the household's money is tracked and balanced.

Forces, from [MISSION.md](../MISSION.md):

- **Buyers pay with their own money.** The app records what they spent for the household, and the accounts are balanced in cycles.
- **Each household chooses how the pot works:** a shared bank account, or a virtual ledger with transfers between members at settlement.
- **No running debts between members.** Transfers between members happen only at settlement.
- **Seamless recording:** decisions are asked only when they are worth it, and a question never blocks the user.
- **European market:** bank transfers use SEPA.

## Decision

### What counts as spent for the household

- A receipt line counts toward the pot when it is **imported** (green), **assigned to an order**, or marked as a **group expense** ([0006](0006-items-orders-receipts.md)).
- **A purchase belongs to the cycle in which its receipt was analysed** (the date of analysis, not the purchase date or when the photo was taken).

### Cycles

- **A cycle closes automatically on a date.** Admins set the cycle length (household setting).
- **A cycle goes through three states:** running → closed → settled. A closed cycle can still be waiting for its settlement (bidding or payments) while the next cycle is already running.
- **Reminder:** one or two weeks before a cycle closes, members with many unresolved lines are notified.
- **Unresolved lines at closing:**
  - lines analysed **before** the reminder are **dropped** (state **expired**: not reimbursed). Members had time to resolve them.
  - lines analysed **after** the reminder **move on** to the next cycle.
- **Fixing mistakes:** while a cycle is running, the buyer and admins can fix mistakes (for example a misread price). After the cycle closes, nobody can.
- **Members can check the current state of their payments at any time,** for example after the reminder, to spot mistakes in time.

### Shares (household setting)

- **Equal:** the cycle's total is split equally.
  - A member who joins mid-cycle carries a **part share by days** in the household (joined on day 45 of 90 → half a share).
  - A member who leaves carries a **full share** (they stay until the cycle ends, [0007](0007-members-devices-admins.md)).
- **Solidary:** after the cycle closes, members **bid** how much of the total they carry, in rounds, until the bids cover the total.
  - Bidding happens **only at the end** of a cycle. Start-of-cycle bidding is dropped.
  - **There is no fallback.** If the bids don't add up, the bidding continues. The members solve it by talking, not through the app.

### Pot mode (household setting)

**Bank account:**

- A shared bank account holds the money. Members pay into it, and buyers are reimbursed from it.
- **Monthly payments** into the account are possible with a longer cycle (for example monthly payments, balanced every three months), **only with equal shares.** An admin sets the monthly amount. At settlement, what each member paid in is set against their share.
- **No bank import for now** (a future goal, see Consequences). The app generates **SEPA credit transfer orders** (ISO 20022 `pain.001` XML) for the reimbursements. An admin downloads the file and imports it into the account's online banking. The export is visible only to admins.
- **An IBAN is required to be reimbursed.** Members who bought for the household but have no IBAN are reminded, for example together with the reminder before closing. If there is still no IBAN at settlement, their reimbursement **waits** until one is entered. It is not dropped.

**Virtual ledger:**

- There is no shared money. At settlement the app calculates the **transfers between members** that even out the bill.
- **Payment:** the payer is shown an **EPC QR code** (GiroCode) to scan with their banking app. They see the recipient's IBAN only inside that one payment.
- **Cash is possible,** for example for members without an IBAN.

### Settlement payments

- Each payment is tracked on its own: **pending → paid → confirmed.** The **receiver confirms** it.
- A settlement can be partly done. For example, one reimbursement still waits for an IBAN while the others are confirmed.

### Bank details

- **The IBAN is optional,** and visible **only to the member themselves.**
- Exceptions: the admin-only export (bank account mode) and the payer's QR code for one payment (ledger mode).

### Sketch

```
Household settings   pot mode (bank account / ledger) · cycle length · share mode (equal / solidary)
                     monthly amount? (bank account mode with equal shares only)
Cycle                start · end · status (running / closed / settled)
Member (added)       IBAN? (visible only to the member)
Bid                  cycle · member · round · amount
Monthly payment      member · cycle · amount · date
Settlement payment   cycle · from (member or the household account) · to · amount
                     status (pending / paid / confirmed)
ReceiptLine (added)  state: … · expired
```

## Rationale

- **Closing on a date, without waiting:** balancing happens even if nobody remembers to start it. Admins only set the rhythm.
- **Analysis date, not purchase date:** it's known reliably (often from the server's clock), and it treats a receipt scanned the day after closing like any other purchase in the new cycle.
- **Dropping only lines that had time:** the reminder gives everyone the same window. Lines analysed after the reminder didn't get that window, so they move on instead of being lost.
- **No fixing after closing:** settled amounts stay settled. Otherwise every correction could change payments that were already made.
- **Bidding only at the end:** the actual total is known then, so bids cover real costs. Bidding against a target at the start would leave a difference to carry over, which has nowhere to live in ledger mode.
- **No fallback for bidding:** solidary payment is a social agreement. When it doesn't add up, the app shouldn't impose a split.
- **Part shares for joiners, full shares for leavers:** joiners didn't benefit from the time before they moved in. Leavers stay until the cycle ends anyway.
- **Monthly payments only with equal shares in bank account mode:** with equal shares the amount is predictable in advance. Solidary amounts are only known after bidding, and ledger mode has no account to pay into.
- **SEPA export and EPC QR codes, no bank import:** both are European standards that work with nearly every bank, without connecting the app to anyone's bank account. Payments stay in the members' and admins' hands.
- **The receiver confirms:** the person who gets the money is the one who knows whether it arrived.
- **IBAN visible only to its owner:** bank details are sensitive. They are shared only where a payment can't work without them.
- **Reimbursements without an IBAN wait instead of being dropped:** the buyer really spent the money, and the household owes it to them.

## Consequences

- **Several cycles can be open at once:** one running, and earlier ones closed but not yet settled. Views and notifications need to show which cycle something belongs to.
- **Bank account mode needs a way to record money coming into the account,** for example monthly payments. Until bank imports exist, someone has to record it (probably an admin). How exactly is still open.
- **Bidding needs its own UI and notifications:** rounds, who has bid, and how far the bids are from the total.
- **SEPA `pain.001` and EPC QR code generation** are new server or client features, with formats to follow exactly.
- **IBANs are personal data** on the server. They must not appear in API responses for other members, in logs, or in exports other than the admin's payment orders.
- **Reminder notifications** (unresolved lines, missing IBAN) need a notification mechanism, which doesn't exist yet.
- **Edits and history:** fixes during a running cycle, expired lines and confirmed payments all need to be traceable. That's a requirement for the storage ADR (event log or state tables), together with invalidation from [0007](0007-members-devices-admins.md).
- **Future goals, not worked towards now:**
  - **Bank imports** in bank account mode: importing the account's transactions (for example monthly payments coming in, and reimbursements going out), so nobody has to record them by hand. See the bank account idea in #3.
  - **Settling right away** when a member leaves ([0007](0007-members-devices-admins.md)).
