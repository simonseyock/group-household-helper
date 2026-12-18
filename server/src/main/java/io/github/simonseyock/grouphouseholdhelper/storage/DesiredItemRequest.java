package io.github.simonseyock.grouphouseholdhelper.storage;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.UUID;

/** The fields a member sets when adding or editing a desired item. Everything but the name is optional. */
public record DesiredItemRequest(
        @NotNull @Pattern(regexp = Names.NOT_BLANK, message = "must not be blank") @Size(max = 100) String name,
        @Size(max = 500) String details,
        @Positive Integer targetAmount,
        UUID storagePlaceId) {

    String trimmedName() {
        return Names.trim(name);
    }

    /** The details without surrounding whitespace, or null if there are none. */
    String trimmedDetails() {
        if (details == null) return null;
        String trimmed = Names.trim(details);
        return trimmed.isEmpty() ? null : trimmed;
    }
}
