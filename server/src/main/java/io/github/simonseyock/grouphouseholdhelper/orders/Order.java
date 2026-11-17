package io.github.simonseyock.grouphouseholdhelper.orders;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.UUID;

/** A request to buy something for the household, e.g. "buy 2 packages of penne". */
public record Order(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) UUID id,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) String item,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) int amount,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) OrderStatus status,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) Instant createdAt) {
}
