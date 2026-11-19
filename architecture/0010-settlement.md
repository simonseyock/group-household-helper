# 0010 — Settlement: its own model, for the pot and other payments

## Status

Accepted

## Context

From #15, after storage ([0009](0009-storage-pot-events.md)). [0008](0008-pot-cycles-settlement.md) settles the pot at the end of a cycle. Members also share other costs, for example a washing machine, a holiday or the electricity bill, and solidary payments are normally anonymous. But 0009 links every booking to a member.

## Decision

**A settlement is its own model.** It can be linked to a pot cycle, or stand alone for other payments.

- **Anyone can start one** and add participants. They don't need to agree.
- **Recipient:** one or more members, or the pot's bank account. Payments to outsiders (the electricity company) are made by a member or from the pot account. Outsiders never appear in bookings.
- **Split:** equal, by days (for a pot cycle, see 0008), or solidary.
- **Paid via:** the pot's bank account, transfers between members (EPC QR code or cash, as in 0008), or a **cash box**.

**Solidary bidding** works as in 0008: rounds until the bids cover the total, no fallback. The server stores the bids, because it has to calculate what's missing. In the app, only the bidder sees their bid. Others see the total covered.

**Cash box:** members put cash into a dedicated physical place. This is the only fully anonymous way. The app only knows the counted total, entered and confirmed by whoever counts it.

**What a share is:** the part of the costs a participant carries, set by the split. That is a different question from who paid: Bob may do all the shopping, but everyone eats the penne. A pot cycle ends in three steps:

1. **Purchases** (during the cycle) record who spent.
2. **Shares** (at settlement) record who carries how much.
3. **Payments** (after settlement) even it out with real money.

| Booking | Bob | Anna | Pot |
|---|---|---|---|
| Purchases: Bob → pot €360 | +360 | | −360 |
| Equal shares: pot → Bob €180, pot → Anna €180 | +180 | −180 | 0 |
| Payment: Anna → Bob €180 | 0 | 0 | 0 |

**Shares are bookings** ([0009](0009-storage-pot-events.md)). When a settlement is calculated, each participant's share is booked from the recipient to the participant (recipient → Anna €180): receiving the share lowers Anna's balance. Paying it is a booking back (Anna → recipient €180), which raises it again. Shares paid into the cash box are booked as one total, without members: recipient → cash box for the shares, cash box → recipient for the counted cash.

**Visibility:** purchases and equal-share settlements are visible to all members. Solidary shares and payments are visible only to the payer and the parties involved. With bank transfers or transfers between members, some people (the account holder, admins, the receiver) still see all or part. That's accepted.

**Statuses:** a settlement goes collecting bids (solidary only) → calculated → paid. Each payment goes pending → paid → confirmed by the receiver. For the cash box, the counted total is the confirmation, and the settlement is paid once it covers the total.

```
Settlement   participants: Members · total · to: Member(s) or Pot
             split (equal / by days / solidary) · paid via (bank account / transfers / cash box)
             linked to: Cycle? · started by: Member · status
Bid          settlement · member · round · amount        (visible only to the bidder)
Payment      settlement · from · to · amount · status    (or one cash box total)
```

## Rationale

- **One model for all shared costs:** bidding, transfers and confirmations are the same for a pot cycle and a washing machine.
- **Cash box:** anonymity is a social promise that bank transfers can't keep. Cash can.
- **Bids on the server:** without them nobody knows what's missing. Hiding them in the app is enough between people who trust each other.
- **Shares as bookings:** a balance then shows what each member owes and is owed, and a closed cycle stays frozen without stored balances.
- **No consent to join:** households agree on costs by talking. The app records the outcome.

## Consequences

- 0008's bids and settlement payments move here. 0009 drops stored cycle balances.
- Bookings need visibility rules, so API responses can't simply list all of them.
- Whoever runs the server can read the bids.
- **Still open:** how cash from the box reaches the recipient.
- Settlement for other payments belongs to milestone 5 (#48).

## Changelog

- 2026-11-19: Shares are bookings from the recipient to the participant (was: transactions from the participant to the recipient); paying a share books it back. See 0009. (#57)
- 2026-11-19: Explains what a share is, the three steps of a pot cycle (purchases, shares, payments) and a worked example. No decision changed. (#57)
