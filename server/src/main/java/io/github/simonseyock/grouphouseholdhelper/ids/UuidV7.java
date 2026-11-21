package io.github.simonseyock.grouphouseholdhelper.ids;

import java.security.SecureRandom;
import java.util.UUID;
import java.util.random.RandomGenerator;

/**
 * Generates time-ordered UUIDs (version 7) as specified in
 * <a href="https://www.rfc-editor.org/rfc/rfc9562.html">RFC 9562</a>. IDs created later sort after earlier ones,
 * which keeps database indexes compact (#15). Java has no built-in generator.
 *
 * <p>How the spec is covered (tested in {@code UuidV7Test}, except the choice of random generator):
 * <ul>
 *   <li>Section 5.7, layout: {@code unix_ts_ms} (48 bits), {@code ver} (4), {@code rand_a} (12), {@code var} (2),
 *       {@code rand_b} (62). Checked against the test vector in Appendix A.6.</li>
 *   <li>Sections 4.1 and 4.2: variant {@code 0b10} in bits 64-65, version {@code 0b0111} in bits 48-51.</li>
 *   <li>Section 6.1: the timestamp is Unix time in milliseconds from the system clock.</li>
 *   <li>Section 6.9: random bits come from a CSPRNG ({@link SecureRandom}), as the spec recommends (SHOULD).</li>
 * </ul>
 *
 * <p>Not implemented: section 6.2's optional methods for ordering IDs created within the same millisecond (counters
 * or extra clock precision). The spec recommends them (SHOULD) only for batch or high-frequency generation, which a
 * household server doesn't do. IDs from the same millisecond are unique but in random order.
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
