# Mission Statement

This project builds an app for a **shared household** (flatmates or a family living together) to manage the money and supplies they share.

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

The household defines the stock it wants to keep of basic goods such as food and hygiene products, for example "2 cans of tomatoes at all times". The app then supports a simple loop:

1. **Check:** members look at the storage to see what is there and what is below its target amount.
2. **Order:** a member marks a missing item as needed, adding it to the shopping list.
3. **Buy:** whoever is at the supermarket opens the app, sees what is missing and buys it.

### Pot and storage are one flow

Expenses and storage are linked, not two separate tools. When someone buys missing items and scans the receipt, that one action charges the pot and restocks the matching storage items.

## Platforms

- **Local server:** runs on hardware the household owns, such as a Raspberry Pi, NAS or home PC, and holds the shared data. It is reachable on the home network.
- **Android app:** the main client for members. It works **offline-first**: it keeps a local copy of the pot, storage and shopping list and syncs with the server whenever it can reach it. In the supermarket, members read the shopping list and tick off purchases from that copy, and the changes sync once they are back home.
- **Web UI:** served by the household's server, so members without Android (or at a desk) can take part while at home.


## Non-goals

- Debts between members (who owes whom)
- Bank account connections or importing bank statements
- Native iOS app (for now)
