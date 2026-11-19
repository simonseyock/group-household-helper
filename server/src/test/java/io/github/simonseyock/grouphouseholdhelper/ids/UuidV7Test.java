package io.github.simonseyock.grouphouseholdhelper.ids;

import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.HashSet;
import java.util.Random;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class UuidV7Test {

    private static final long UNIX_MILLIS = Instant.parse("2026-11-19T10:15:30.123Z").toEpochMilli();

    @Test
    void isVersion7WithTheRfcVariant() {
        UUID uuid = UuidV7.next();

        assertThat(uuid.version()).isEqualTo(7);
        assertThat(uuid.variant()).isEqualTo(2);
    }

    @Test
    void storesTheTimeInMilliseconds() {
        UUID uuid = UuidV7.next(UNIX_MILLIS, new Random(1));

        assertThat(UuidV7.unixMillis(uuid)).isEqualTo(UNIX_MILLIS);
    }

    @Test
    void startsWithTheTimestampInHex() {
        UUID uuid = UuidV7.next(0x0193_4A2B_3C4DL, new Random(1));

        assertThat(uuid.toString()).startsWith("01934a2b-3c4d-7");
    }

    @Test
    void laterIdsSortAfterEarlierOnes() {
        Random random = new Random(1);
        UUID earlier = UuidV7.next(UNIX_MILLIS, random);
        UUID later = UuidV7.next(UNIX_MILLIS + 1, random);

        assertThat(later.toString()).isGreaterThan(earlier.toString());
        assertThat(later).isGreaterThan(earlier);
    }

    @Test
    void idsInTheSameMillisecondDiffer() {
        Random random = new Random(1);
        Set<UUID> uuids = new HashSet<>();
        for (int i = 0; i < 10_000; i++) {
            uuids.add(UuidV7.next(UNIX_MILLIS, random));
        }

        assertThat(uuids).hasSize(10_000);
    }

    @Test
    void currentTimeIsUsedByDefault() {
        long beforeMillis = System.currentTimeMillis();
        UUID uuid = UuidV7.next();
        long afterMillis = System.currentTimeMillis();

        assertThat(UuidV7.unixMillis(uuid)).isBetween(beforeMillis, afterMillis);
    }
}
