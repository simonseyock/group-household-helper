package io.github.simonseyock.grouphouseholdhelper.pot;

import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatNullPointerException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class BookingTest {

    private static final Party.Pot POT = new Party.Pot(UUID.randomUUID());
    private static final UUID ANNA = UUID.randomUUID();
    private static final Party.Member ANNA_PARTY = new Party.Member(ANNA);
    private static final Cause LINE = new Cause.ReceiptLine(UUID.randomUUID());
    private static final Actor BY_ANNA = new Actor.Member(ANNA);
    private static final Instant AT = Instant.parse("2026-11-19T10:15:30Z");

    private static Booking purchase(long amountCents) {
        return new Booking(UUID.randomUUID(), ANNA_PARTY, POT, amountCents, LINE, BY_ANNA, AT, UUID.randomUUID());
    }

    @Test
    void recordsAPurchaseFromTheBuyerToThePot() {
        Booking booking = purchase(290);

        assertThat(booking.from()).isEqualTo(ANNA_PARTY);
        assertThat(booking.to()).isEqualTo(POT);
        assertThat(booking.amountCents()).isEqualTo(290);
    }

    @Test
    void rejectsZeroAmount() {
        assertThatThrownBy(() -> purchase(0)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rejectsNegativeAmount() {
        assertThatThrownBy(() -> purchase(-290)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rejectsMoneyMovingToTheSameParty() {
        assertThatThrownBy(() -> new Booking(
                UUID.randomUUID(), ANNA_PARTY, new Party.Member(ANNA), 290, LINE, BY_ANNA, AT, null))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void cycleIdIsEmptyForAStandaloneSettlement() {
        Booking share = new Booking(UUID.randomUUID(), ANNA_PARTY, new Party.Member(UUID.randomUUID()),
                18_000, new Cause.SettlementShare(UUID.randomUUID()), new Actor.App(), AT, null);

        assertThat(share.cycleId()).isNull();
    }

    @Test
    void cashBoxTotalHasNoMember() {
        Booking total = new Booking(UUID.randomUUID(), new Party.CashBox(), POT, 240_000,
                new Cause.SettlementShare(UUID.randomUUID()), BY_ANNA, AT, UUID.randomUUID());

        assertThat(total.from()).isInstanceOf(Party.CashBox.class);
    }

    @Test
    void cancellationPointsAtTheCancelledBookingAndSwapsTheParties() {
        Booking original = purchase(1_290);

        Booking cancellation = new Booking(UUID.randomUUID(), original.to(), original.from(),
                original.amountCents(), new Cause.Cancellation(original.id()), BY_ANNA, AT, original.cycleId());

        assertThat(cancellation.cause()).isEqualTo(new Cause.Cancellation(original.id()));
        assertThat(cancellation.from()).isEqualTo(original.to());
    }

    @Test
    void requiresTheMandatoryFields() {
        assertThatNullPointerException().isThrownBy(
                () -> new Booking(null, ANNA_PARTY, POT, 290, LINE, BY_ANNA, AT, null));
        assertThatNullPointerException().isThrownBy(
                () -> new Booking(UUID.randomUUID(), ANNA_PARTY, POT, 290, null, BY_ANNA, AT, null));
        assertThatNullPointerException().isThrownBy(
                () -> new Booking(UUID.randomUUID(), ANNA_PARTY, POT, 290, LINE, null, AT, null));
    }

    @Test
    void correctionNeedsAReason() {
        assertThatThrownBy(() -> new Cause.Correction(" ")).isInstanceOf(IllegalArgumentException.class);
    }
}
