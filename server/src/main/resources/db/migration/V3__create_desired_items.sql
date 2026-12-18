-- A desired item is something the household wants regularly, e.g. "Penne" (STO-2, ADR 0006).
-- Names are unique, ignoring case, like storage places. The target amount is optional and only a guide.
-- An item is in at most one place. Deleting a place leaves its items without one, unless the member
-- chose to move or delete them first (#99).
CREATE TABLE desired_items (
    id               UUID        PRIMARY KEY,
    name             TEXT        NOT NULL CHECK (length(trim(name)) > 0),
    details          TEXT,
    target_amount    INTEGER     CHECK (target_amount > 0),
    storage_place_id UUID        REFERENCES storage_places (id) ON DELETE SET NULL,
    created_at       TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX desired_items_name_key ON desired_items (lower(name));
CREATE INDEX desired_items_storage_place_id_idx ON desired_items (storage_place_id);
