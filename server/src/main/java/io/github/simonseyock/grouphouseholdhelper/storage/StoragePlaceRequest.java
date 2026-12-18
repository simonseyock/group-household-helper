package io.github.simonseyock.grouphouseholdhelper.storage;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** The fields a member sets when creating or renaming a storage place. */
public record StoragePlaceRequest(
        @NotNull @Pattern(regexp = Names.NOT_BLANK, message = "must not be blank") @Size(max = 100) String name) {

    /** The name without leading and trailing whitespace, Unicode spaces included. */
    String trimmedName() {
        return Names.trim(name);
    }
}
