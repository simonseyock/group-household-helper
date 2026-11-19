package io.github.simonseyock.grouphouseholdhelper.pot;

import java.util.Objects;
import java.util.UUID;

/** Who money moves between in a {@link Transaction} (ADR 0009, 0010). */
public sealed interface Party {

    /** A member of the household. */
    record Member(UUID memberId) implements Party {
        public Member {
            Objects.requireNonNull(memberId, "memberId");
        }
    }

    /** A pot. There's one per household for now, but pots have IDs so more can be added later. */
    record Pot(UUID potId) implements Party {
        public Pot {
            Objects.requireNonNull(potId, "potId");
        }
    }

    /** The cash box: shares paid into it are recorded as one total, without members (ADR 0010). */
    record CashBox() implements Party {
    }
}
