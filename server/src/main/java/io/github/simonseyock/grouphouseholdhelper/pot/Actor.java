package io.github.simonseyock.grouphouseholdhelper.pot;

import java.util.Objects;
import java.util.UUID;

/** Who recorded a {@link Transaction}: a member, or the app for automatic ones (ADR 0009). */
public sealed interface Actor {

    /** A member, for example the buyer of a matched receipt line or an admin making a correction. */
    record Member(UUID memberId) implements Actor {
        public Member {
            Objects.requireNonNull(memberId, "memberId");
        }
    }

    /** The app itself, for example for assumed regular payments. */
    record App() implements Actor {
    }
}
