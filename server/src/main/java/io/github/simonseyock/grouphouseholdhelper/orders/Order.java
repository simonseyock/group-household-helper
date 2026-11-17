package io.github.simonseyock.grouphouseholdhelper.orders;

import java.time.Instant;
import java.util.UUID;

/** A request to buy something for the household, e.g. "buy 2 packages of penne". */
public record Order(UUID id, String item, int amount, OrderStatus status, Instant createdAt) {
}
