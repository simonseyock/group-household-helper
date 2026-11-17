-- An order is a request to buy something for the household, e.g. "buy 2 packages of penne".
-- It does not track stock levels (see MISSION.md); it is open until enough has been bought.
CREATE TABLE orders (
    id         UUID        PRIMARY KEY,
    item       TEXT        NOT NULL CHECK (length(trim(item)) > 0),
    amount     INTEGER     NOT NULL CHECK (amount > 0),
    status     TEXT        NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'fulfilled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX orders_status_created_at_idx ON orders (status, created_at);
