# 0008 — Domain model: pot, cycles and settlement

## Status

Accepted

## Context

The third concept from #15, after [0006](0006-items-orders-receipts.md) (items, orders, receipts) and [0007](0007-members-devices-admins.md) (members): how the household's money is tracked and balanced. From [MISSION.md](../../../MISSION.md): buyers pay with their own money and accounts are balanced in cycles. Each household picks a shared bank account or a virtual ledger. There are no running debts between members, questions never block anyone, and payments use SEPA.

## Decision

**What counts:** receipt lines that are imported, assigned to an order, or group expenses. A purchase belongs to the cycle in which its receipt was **analysed**.

**Cycles**

- Close automatically on a date. Admins set the length.
- States: running → closed → settled. A closed cycle can wait for bidding or payments while the next one runs.
- One or two weeks before closing, members with many unresolved lines are reminded. At closing, unresolved lines analysed before the reminder **expire** (not reimbursed). Later ones move to the next cycle.
- The buyer and admins can fix mistakes while a cycle runs, but not after it closes. Members can check their current balance at any time.

**Shares (household setting)**

- **Equal:** joiners carry a part share by days (joined on day 45 of 90 → half). Leavers carry a full share.
- **Solidary:** after closing, members bid what they carry, in rounds, until the bids cover the total. Only at the end of a cycle. No fallback: if it doesn't add up, members sort it out by talking. Bids can be paid anonymously into a cash box ([0010](0010-settlement.md)).

**Pot mode (household setting)**

- **Bank account:** members pay in, and buyers are reimbursed from the account.
  - With equal shares, an admin can set monthly payments with a longer cycle (for example monthly payments, balanced every three months). The app assumes the payments arrive and records them ([0009](0009-storage-pot-events.md)). A member who joins mid-month pays from the next month. At settlement, payments in are set against each share.
  - The app exports reimbursements as SEPA `pain.001` files for admins to import into online banking. No bank import for now.
  - Reimbursement needs an IBAN. Without one, members are reminded, and the reimbursement waits until it's entered.
- **Virtual ledger:** at settlement the app calculates transfers between members. The payer gets an EPC QR code (GiroCode) for each transfer. Cash is possible.

**Settlement:** closing a cycle starts a settlement ([0010](0010-settlement.md)), which holds the bids and payments. Each payment goes pending → paid → confirmed by the receiver. A settlement can be partly done.

**IBAN:** optional and visible only to its owner, except in the admin export and in the payer's QR code for one payment.

```
Household settings   pot mode · cycle length · share mode · monthly amount?
Cycle                start · end · status (running / closed / settled)
Member (added)       IBAN?
Monthly payment      member · cycle · amount · date
Settlement           see 0010, linked to the cycle
ReceiptLine (added)  state: … · expired
```

## Rationale

- **Closing on a date:** balancing happens even if nobody remembers.
- **Analysis date:** known reliably, and a receipt scanned after closing simply counts in the new cycle.
- **Expiring only lines that had time:** the reminder gives everyone the same window.
- **No fixes after closing:** settled amounts stay settled.
- **Bidding at the end:** bids cover the real total, with no difference to carry over (which ledger mode couldn't hold). No fallback, because solidarity is a social agreement.
- **Part shares for joiners, full for leavers:** joiners didn't benefit before moving in. Leavers stay until the end anyway.
- **Monthly payments only with equal shares:** only then is the amount known in advance.
- **SEPA export and EPC QR codes, no bank connection:** European standards that work with nearly every bank, and payments stay in people's hands.
- **Receiver confirms:** they know whether the money arrived.
- **IBAN privacy, and waiting instead of dropping:** bank details are sensitive. The household still owes the buyer.

## Consequences

- Several cycles can be open at once. Views and notifications must show which cycle something belongs to.
- Bidding needs its own UI and notifications.
- `pain.001` and EPC QR generation must follow the formats exactly.
- IBANs are personal data: never in other members' API responses, logs or other exports.
- Reminders need a notification mechanism, which doesn't exist yet.
- Fixes and payments are traceable as bookings ([0009](0009-storage-pot-events.md)).
- **Future goals:** bank imports in bank account mode (see #3), and settling right away when a member leaves.

## Changelog

- 2026-11-19: Monthly payments are assumed and recorded by the app; joiners pay from the next month. See 0009. (#52)
- 2026-11-19: Bids and settlement payments move to the settlement model; solidary bids can be paid into a cash box. See 0010. (#52)
- 2026-11-19: Pot fixes and payments are bookings (was: transactions). See 0009. (#57)
