package io.github.simonseyock.grouphouseholdhelper.ids;

import java.security.SecureRandom;
import java.util.UUID;
import java.util.random.RandomGenerator;

/**
 * Generates time-ordered UUIDs (version 7, RFC 9562): 48 bits of Unix time in milliseconds, then random bits. IDs
 * created later sort after earlier ones, which keeps database indexes compact (#15). Java has no built-in generator.
 */
public final class UuidV7 {

    private static final RandomGenerator RANDOM = new SecureRandom();

    private UuidV7() {
    }

    /** A new UUIDv7 for the current time. */
    public static UUID next() {
        return next(System.currentTimeMillis(), RANDOM);
    }

    static UUID next(long unixMillis, RandomGenerator random) {
        long mostSignificantBits = (unixMillis << 16) | 0x7000L | (random.nextLong() & 0x0FFFL);
        long leastSignificantBits = (random.nextLong() & 0x3FFF_FFFF_FFFF_FFFFL) | 0x8000_0000_0000_0000L;
        return new UUID(mostSignificantBits, leastSignificantBits);
    }

    /** The Unix time in milliseconds stored in a UUIDv7. */
    public static long unixMillis(UUID uuid) {
        return uuid.getMostSignificantBits() >>> 16;
    }
}
