package io.github.simonseyock.grouphouseholdhelper.storage;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

/** Where the household keeps items, e.g. "Shelf" or "Fridge" (STO-1). */
public record StoragePlace(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) UUID id,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) String name) {
}
