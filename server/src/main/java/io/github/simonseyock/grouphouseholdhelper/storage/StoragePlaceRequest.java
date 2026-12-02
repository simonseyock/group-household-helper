package io.github.simonseyock.grouphouseholdhelper.storage;

import jakarta.validation.constraints.NotBlank;

/** The fields a member sets when creating or renaming a storage place. */
public record StoragePlaceRequest(@NotBlank String name) {
}
