package io.github.simonseyock.grouphouseholdhelper.pot;

import java.util.random.RandomGenerator;

/**
 * Splits an amount of money into parts. Money is a plain {@code long} in cents throughout the app (#15).
 */
public final class Split {

    private Split() {
    }

    /**
     * Splits {@code totalCents} into {@code parts} amounts that add up exactly to it and differ by at most one cent.
     * Cents that don't divide evenly go to randomly chosen parts, at most one extra cent each.
     *
     * @param totalCents the amount to split, not negative
     * @param parts how many parts, at least one
     * @param random decides which parts get the leftover cents
     * @return the parts, in cents
     */
    public static long[] evenly(long totalCents, int parts, RandomGenerator random) {
        if (totalCents < 0) {
            throw new IllegalArgumentException("totalCents must not be negative: " + totalCents);
        }
        if (parts < 1) {
            throw new IllegalArgumentException("parts must be at least 1: " + parts);
        }

        long[] partCents = new long[parts];
        long baseCents = totalCents / parts;
        int leftoverCents = (int) (totalCents % parts);

        int[] order = shuffledIndices(parts, random);
        for (int i = 0; i < parts; i++) {
            partCents[order[i]] = baseCents + (i < leftoverCents ? 1 : 0);
        }
        return partCents;
    }

    private static int[] shuffledIndices(int count, RandomGenerator random) {
        int[] indices = new int[count];
        for (int i = 0; i < count; i++) {
            indices[i] = i;
        }
        for (int i = count - 1; i > 0; i--) {
            int j = random.nextInt(i + 1);
            int swap = indices[i];
            indices[i] = indices[j];
            indices[j] = swap;
        }
        return indices;
    }
}
