# Mission Statement

This project builds an app for a **shared household** (flatmates or a family living together) to manage the money and supplies they share. It is meant for **households of 5 to 25 people**, where many members shop, order and pay into the pot independently of each other. It targets the **European market**, where shopping on foot or by bike is more common than by car.

## What it does

### One shared pot

The household has a single common fund. Whoever buys something for the household pays with their own money, and the app records it as spent for the household. The pot is **opt-in** for each member: members choose whether they take part in it at all. Charging the pot is opt-in too: a purchase only counts as spent once the buyer adds an amount by scanning the receipt. A purchase without an amount means the buyer shopped for the household but doesn't want money for it. The accounts are balanced in **cycles**, for example every three months: at the end of a cycle, each member's share is set against what they spent for the household.

The default way to pay is **solidary payment without a bank account**. There is no shared money. At the end of a cycle, members state how much they want to carry, in bidding rounds until the bids cover the total, and the app calculates the transfers between members that even out the bill. A shared bank account that members pay into and buyers are reimbursed from is a future goal, and its features are on hold for now.

At any time anyone can see:

- the balance of the pot
- what the money was spent on

Nobody can see who paid how much or who bought what, not even admins. Each member sees only their own payments, purchases and balance. At settlement, whoever receives a transfer from another member learns about that one payment, which is accepted. The cash box keeps a payment fully anonymous.

During a cycle, nobody owes anything to another member. Spending only counts as spent for the household. Transfers between members exist only at settlement.

### Scannable receipts

After a shopping trip a member scans the receipt. Taking the photo always works without a connection. The photo is analysed on the server, once the phone reaches it. The app reads the individual line items and their prices and books them against the pot. It links each line to the open orders it fulfils. A line that clearly matches an open order closes it on its own, without asking.

The flow:

1. **Take a picture** of the receipt.
2. **Analysis:** the app analyses it, with a waiting animation if that takes a moment. If the photo can't be analysed yet (no connection), the app keeps it as an icon showing the photo, one icon per photo (for example two shops on one trip). Back home, the buyer taps an icon to continue that photo's flow from here.
3. **Crop:** in a transition, the picture crops itself to the actual list of line items.
4. **Marks:** all marks appear at once on the cropped picture: a **green tick** after each line it imported successfully, and a **blue question mark** after each line it is unsure about.
5. **Morph:** after a short moment the picture morphs into a button for reviewing the questionable lines. A member who has no time can stop here.
6. **Review (any time):** tapping the button lists all question marks. Each line can be dealt with easily:
   - **dismissed:** not for the pot, for example a private purchase on the same receipt
   - **assigned to an order,** with suggestions, which closes the order
   - **marked as a group expense without an order,** so it is charged to the pot without closing anything

A line the app is unsure about is never charged to the pot on a guess, because it may be a private expense.

One or two weeks before a cycle is balanced, the app notifies members who still have many unresolved lines, so they can sort them out in time.

### Household storage

The household keeps a list of basic goods it always wants at home, such as food and hygiene products, each with a target amount as a guide (for example "2 packages of penne"). The app does **not** track how much of anything is currently in storage. Nobody records what gets used up. The real cupboard is the source of truth, and the app only handles what needs to be bought:

1. **Notice:** a member sees in the real cupboard that something is running low.
2. **Order:** they create an order in the app, for example "we have too little penne, buy 2 packages".
3. **Buy:** whoever goes shopping starts a shopping trip (see below) and buys what's needed.
4. **Fulfil:** the order is fulfilled when the shopper ticks it off, confirms the whole trip, or scans the receipt. Once purchases show that at least the ordered amount has been bought (2 packages of penne, possibly across several trips or members), the app marks the order as fulfilled and the item counts as sufficient again.

### Shopping trips

1. **On the way:** the shopper picks the supermarket they're going to, and the shopping list is filtered to what can be bought there.
2. **Start:** they tap start, which begins the trip. Nobody claims the list: several members can shop at the same time and tick off items from the same list. Others see that an item was ticked off, but not who ticked it or who is shopping.
3. **In the shop:** the shopper can tick off items. A ticked item is reported as bought, with no further interaction. Ticking is optional: the app asks nothing in the shop, because the supermarket is busy and the shopper has a basket or bags in hand.
4. **Finish:** a trip is finished in one of these ways:
   - the shopper confirms the whole shopping list at once at the end
   - the shopper scans the receipt, at home or on the way
   - automatically, 30 minutes after the last tick, if any items were ticked
5. **Receipt reminder:** if the receipt hasn't been scanned yet, the app sends a notification asking for it.

Starting a trip and ticking off items work without a connection. The ticks sync once the phone reaches the server.

Open shopping trips are not counted in a cycle. A trip still open when a cycle closes counts in the next one.

### Pot and orders are one flow

Expenses and orders are linked, not two separate tools. When someone scans the receipt after shopping, that one action charges the pot **and** counts the recognised items towards open orders, fulfilling them when enough has been bought.

### Notifications and calendar

- **Notifications:** the app reminds members of things that need them, such as the receipt reminder after a shopping trip, the reminder about unresolved lines before balancing, bidding rounds, and calendar events.
- **Calendar:** a shared household calendar for important dates, such as garbage collection, and for scheduling the use of the community space.

The calendar depends on notifications: a date only helps if members are reminded of it.

## Principles

- **Recording a purchase is as easy and seamless as possible, and every decision the app asks for must be valuable.** The app never asks for something it already knows, and it never makes a question block the user.
  - Rationale: after getting home with full bags, you still have to carry everything in, and you've already made a lot of decisions in the shop. You want to get on with your day as fast as possible.

## Platforms

- **Local server:** runs on hardware the household owns, such as a Raspberry Pi, NAS or home PC, and holds the shared data. It is reachable on the home network. This is the primary goal. Instances running in the cloud are a future goal.
- **Android app:** the main client for members. It works **offline in the shop**: it keeps a copy of the open orders and refreshes it whenever it can reach the server. In the supermarket, members read the shopping list from that copy and tick off items, and the ticks sync later. Receipt photos taken without a connection sync once the phone reaches the server.
- **Web UI:** mobile first, served by the household's server, so members without Android (or at a desk) can take part while at home.


## Non-goals

- Running debts between members (Splitwise-style). Transfers between members happen only at settlement.
- An accurate inventory of what is currently in storage (no tracking of consumption or stock levels)
- Native iOS app (for now)
