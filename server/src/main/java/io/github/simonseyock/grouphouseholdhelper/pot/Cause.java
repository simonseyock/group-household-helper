package io.github.simonseyock.grouphouseholdhelper.pot;

import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/** Why a {@link Booking} was made (ADR 0009, 0010). */
public sealed interface Cause {

    /** A receipt line matched to an order (including green lines) or added as a group expense. */
    record ReceiptLine(UUID receiptLineId) implements Cause {
        public ReceiptLine {
            Objects.requireNonNull(receiptLineId, "receiptLineId");
        }
    }

    /** A participant's share of a settlement, booked from the recipient to the participant, or the cash box total. */
    record SettlementShare(UUID settlementId) implements Cause {
        public SettlementShare {
            Objects.requireNonNull(settlementId, "settlementId");
        }
    }

    /** A payment made to settle a settlement. */
    record SettlementPayment(UUID settlementId, UUID paymentId) implements Cause {
        public SettlementPayment {
            Objects.requireNonNull(settlementId, "settlementId");
            Objects.requireNonNull(paymentId, "paymentId");
        }
    }

    /** An assumed regular payment into the pot's bank account, for the payment cycle starting on that date. */
    record RegularPayment(LocalDate paymentCycleStart) implements Cause {
        public RegularPayment {
            Objects.requireNonNull(paymentCycleStart, "paymentCycleStart");
        }
    }

    /** A free correction that balances out a mistake from a closed cycle. */
    record Correction(String reason) implements Cause {
        public Correction {
            Objects.requireNonNull(reason, "reason");
            if (reason.isBlank()) {
                throw new IllegalArgumentException("a correction needs a reason");
            }
        }
    }

    /** Cancels an earlier booking, for example a withdrawn line or the old price of a fixed one. */
    record Cancellation(UUID cancelledBookingId) implements Cause {
        public Cancellation {
            Objects.requireNonNull(cancelledBookingId, "cancelledBookingId");
        }
    }
}
