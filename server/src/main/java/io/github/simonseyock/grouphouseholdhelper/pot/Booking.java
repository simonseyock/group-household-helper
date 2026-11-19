package io.github.simonseyock.grouphouseholdhelper.pot;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/**
 * A change in what parties owe each other: value goes from one party to another, whether or not money changes hands
 * at that moment. A purchase, for example, goes from the buyer to the pot and stays a difference until settlement.
 * Bookings are never removed or changed: mistakes are undone by a new booking with a {@link Cause.Cancellation}
 * cause. Balances are derived from all bookings: sending raises a party's balance and receiving lowers it, so a
 * member's balance is what they sent minus what they received (ADR 0009).
 *
 * @param id the booking's ID
 * @param from who sends the value; their balance goes up
 * @param to who receives it; their balance goes down
 * @param amountCents the amount in cents, always more than zero
 * @param cause why it was booked
 * @param by who recorded it
 * @param at when the server recorded it
 * @param cycleId the pot cycle it belongs to, or {@code null} for a standalone settlement
 */
public record Booking(
        UUID id,
        Party from,
        Party to,
        long amountCents,
        Cause cause,
        Actor by,
        Instant at,
        UUID cycleId) {

    public Booking {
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
