package io.github.simonseyock.grouphouseholdhelper.ids;

import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Random;
import java.util.Set;
import java.util.UUID;
import java.util.random.RandomGenerator;

import static org.assertj.core.api.Assertions.assertThat;

class UuidV7Test {

    private static final long UNIX_MILLIS = Instant.parse("2026-11-19T10:15:30.123Z").toEpochMilli();

    /** RFC 9562, sections 4.1 and 4.2. */
    @Test
    void isVersion7WithTheRfcVariant() {
        UUID uuid = UuidV7.next();

        assertThat(uuid.version()).isEqualTo(7);
        assertThat(uuid.variant()).isEqualTo(2);
    }

    /** RFC 9562, Appendix A.6: the example UUIDv7 for 2022-02-22 14:22:22.00 GMT-05:00 (0x017F22E279B0). */
    @Test
    void matchesTheRfc9562TestVector() {
        long unixMillis = 0x017F_22E2_79B0L;
        long randA = 0xCC3L;                       // 12 bits
        long randB = 0x18C4_DC0C_0C07_398FL;       // 62 bits: 0b01, then 0x8C4DC0C0C07398F
        RandomGenerator fixedRandom = sequence(randA, randB);

        UUID uuid = UuidV7.next(unixMillis, fixedRandom);

        assertThat(uuid.toString()).isEqualTo("017f22e2-79b0-7cc3-98c4-dc0c0c07398f");
        assertThat(unixMillis).isEqualTo(1_645_557_742_000L);
    }

    private static RandomGenerator sequence(long... values) {
        Iterator<Long> iterator = Arrays.stream(values).boxed().iterator();
        return iterator::next;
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

    /** RFC 9562, section 6.1. */
    @Test
    void currentTimeIsUsedByDefault() {
        long beforeMillis = System.currentTimeMillis();
        UUID uuid = UuidV7.next();
        long afterMillis = System.currentTimeMillis();

        assertThat(UuidV7.unixMillis(uuid)).isBetween(beforeMillis, afterMillis);
    }
}
