-- A storage place is where the household keeps items, e.g. "Shelf" or "Fridge" (STO-1, ADR 0006).
-- Names are unique, ignoring case: "Fridge" and "fridge" would be the same place to a member.
CREATE TABLE storage_places (
    id         UUID        PRIMARY KEY,
    name       TEXT        NOT NULL CHECK (length(trim(name)) > 0),
    created_at TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX storage_places_name_key ON storage_places (lower(name));
