package io.github.simonseyock.grouphouseholdhelper.pot;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Random;
import java.util.Set;
import java.util.random.RandomGenerator;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SplitTest {

    @Test
    void splitsEvenlyWithoutLeftover() {
        assertThat(Split.evenly(9_000, 3, new Random(1))).containsExactly(3_000, 3_000, 3_000);
    }

    @Test
    void hundredEurosThreeWaysGivesOneExtraCentToOnePart() {
        long[] partCents = Split.evenly(10_000, 3, new Random(1));

        assertThat(partCents).containsExactlyInAnyOrder(3_334, 3_333, 3_333);
    }

    @Test
    void partsAlwaysAddUpAndDifferByAtMostOneCent() {
        RandomGenerator random = new Random(42);
        for (long totalCents = 0; totalCents < 500; totalCents++) {
            for (int parts = 1; parts <= 25; parts++) {
                long[] partCents = Split.evenly(totalCents, parts, random);

                assertThat(partCents).hasSize(parts);
                assertThat(Arrays.stream(partCents).sum()).isEqualTo(totalCents);
                long minCents = Arrays.stream(partCents).min().orElseThrow();
                long maxCents = Arrays.stream(partCents).max().orElseThrow();
                assertThat(maxCents - minCents).isLessThanOrEqualTo(1);
            }
        }
    }

    @Test
    void sameSeedGivesTheSameParts() {
        assertThat(Split.evenly(10_001, 7, new Random(5))).containsExactly(Split.evenly(10_001, 7, new Random(5)));
    }

    @Test
    void leftoverCentsGoToDifferentPartsDependingOnRandom() {
        Set<Integer> partsWithExtraCent = new HashSet<>();
        for (int seed = 0; seed < 50; seed++) {
            long[] partCents = Split.evenly(10_000, 3, new Random(seed));
            for (int i = 0; i < partCents.length; i++) {
                if (partCents[i] == 3_334) {
                    partsWithExtraCent.add(i);
                }
            }
        }

        assertThat(partsWithExtraCent).containsExactlyInAnyOrder(0, 1, 2);
    }

    @Test
    void rejectsNegativeTotal() {
        assertThatThrownBy(() -> Split.evenly(-1, 2, new Random(1))).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rejectsLessThanOnePart() {
        assertThatThrownBy(() -> Split.evenly(100, 0, new Random(1))).isInstanceOf(IllegalArgumentException.class);
    }
}
