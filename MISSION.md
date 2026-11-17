# Mission Statement

This project builds an app for a **shared household** (flatmates or a family living together) to manage the money and supplies they share. It is meant for **bigger households of 10 or more people**, where many members shop, order and pay into the pot independently of each other.

## What it does

### One shared pot

The household has a single common fund. Members pay money into the pot and shared purchases are paid out of it. At any time anyone can see:

- how much is left in the pot
- what each member has paid in
- what the money was spent on

The pot is the only balance. Working out who owes whom (Splitwise-style debts between members) is not part of the model.

### Scannable receipts

After a shopping trip a member scans the receipt. The app reads the individual line items and their prices and books the purchase against the pot. Members can review and correct what was recognised before saving it.

### Household storage

The household keeps a list of basic goods it always wants at home, such as food and hygiene products, each with a target amount as a guide (for example "2 packages of penne"). The app does **not** track how much of anything is currently in storage. Nobody records what gets used up. The real cupboard is the source of truth, and the app only handles what needs to be bought:

1. **Notice:** a member sees in the real cupboard that something is running low.
2. **Order:** they create an order in the app, for example "we have too little penne, buy 2 packages".
3. **Buy:** whoever is at the supermarket opens the app, sees the open orders and buys what's needed.
4. **Fulfil:** once purchases show that at least the ordered amount has been bought (2 packages of penne, possibly across several trips or members), the app marks the order as fulfilled and the item counts as sufficient again.

### Pot and orders are one flow

Expenses and orders are linked, not two separate tools. When someone scans the receipt after shopping, that one action charges the pot **and** counts the recognised items towards open orders, fulfilling them when enough has been bought.

## Platforms

- **Local server:** runs on hardware the household owns, such as a Raspberry Pi, NAS or home PC, and holds the shared data. It is reachable on the home network.
- **Android app:** the main client for members. It works **offline-first**: it keeps a local copy of the pot and the open orders and syncs with the server whenever it can reach it. In the supermarket, members read the shopping list and tick off purchases from that copy, and the changes sync once they are back home.
- **Web UI:** served by the household's server, so members without Android (or at a desk) can take part while at home.


## Non-goals

- Debts between members (who owes whom)
- An accurate inventory of what is currently in storage (no tracking of consumption or stock levels)
- Bank account connections or importing bank statements
- Native iOS app (for now)
