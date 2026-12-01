package io.github.simonseyock.grouphouseholdhelper.time;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AdjustableClockTest {

    private static final Instant START = Instant.parse("2026-12-01T10:00:00Z");

    private final AdjustableClock clock = new AdjustableClock(Clock.fixed(START, ZoneOffset.UTC));

    @Test
    void followsTheBaseClockUntilAdvanced() {
        assertThat(clock.instant()).isEqualTo(START);
    }

    @Test
    void advancingAddsUp() {
        clock.advance(Duration.ofMinutes(29));
        clock.advance(Duration.ofMinutes(2));

        assertThat(clock.instant()).isEqualTo(START.plus(Duration.ofMinutes(31)));
    }

    @Test
    void neverGoesBackwards() {
        assertThatThrownBy(() -> clock.advance(Duration.ofMinutes(-1)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThat(clock.instant()).isEqualTo(START);
    }

    @Test
    void aClockInAnotherZoneMovesTogether() {
        Clock berlin = clock.withZone(ZoneId.of("Europe/Berlin"));

        clock.advance(Duration.ofHours(1));

        assertThat(berlin.instant()).isEqualTo(START.plus(Duration.ofHours(1)));
        assertThat(berlin.getZone()).isEqualTo(ZoneId.of("Europe/Berlin"));
    }
}
