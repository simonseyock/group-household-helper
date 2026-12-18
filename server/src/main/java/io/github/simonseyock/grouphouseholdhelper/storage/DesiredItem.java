package io.github.simonseyock.grouphouseholdhelper.storage;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

/**
 * Something the household wants regularly, e.g. "Penne" (STO-2). The target amount is only a guide and
 * plays no part in ordering (ADR 0006).
 */
public record DesiredItem(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) UUID id,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) String name,
        @Schema(nullable = true) String details,
        @Schema(nullable = true) Integer targetAmount,
        @Schema(nullable = true, description = "The place the item is kept in, if any") UUID storagePlaceId) {
}
