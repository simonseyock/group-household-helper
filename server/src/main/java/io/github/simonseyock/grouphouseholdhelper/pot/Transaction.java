package io.github.simonseyock.grouphouseholdhelper.pot;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/**
 * A movement of money from one party to another. Transactions are never removed or changed: mistakes are undone by
 * a new transaction with a {@link Cause.Cancellation} cause. Balances are derived from all transactions (ADR 0009).
 *
 * @param id the transaction's ID
 * @param from who the money comes from
 * @param to who the money goes to
 * @param amountCents the amount in cents, always more than zero
 * @param cause why the money moved
 * @param by who recorded it
 * @param at when the server recorded it
 * @param cycleId the pot cycle it belongs to, or {@code null} for a standalone settlement
 */
public record Transaction(
        UUID id,
        Party from,
        Party to,
        long amountCents,
        Cause cause,
        Actor by,
        Instant at,
        UUID cycleId) {

    public Transaction {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(from, "from");
        Objects.requireNonNull(to, "to");
        Objects.requireNonNull(cause, "cause");
        Objects.requireNonNull(by, "by");
        Objects.requireNonNull(at, "at");
        if (amountCents <= 0) {
            throw new IllegalArgumentException("amountCents must be more than zero: " + amountCents);
        }
        if (from.equals(to)) {
            throw new IllegalArgumentException("from and to must differ: " + from);
        }
    }
}
