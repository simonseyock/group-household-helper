package io.github.simonseyock.grouphouseholdhelper.storage;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** The fields a member sets when creating or renaming a storage place. */
public record StoragePlaceRequest(
        // At least one character that isn't whitespace, Unicode spaces such as U+00A0 included.
        @NotNull @Pattern(regexp = "(?sU).*\\S.*", message = "must not be blank") @Size(max = 100) String name) {

    private static final java.util.regex.Pattern EDGE_WHITESPACE =
            java.util.regex.Pattern.compile("^\\s+|\\s+$", java.util.regex.Pattern.UNICODE_CHARACTER_CLASS);

    /** The name without leading and trailing whitespace, Unicode spaces included. */
    String trimmedName() {
        return EDGE_WHITESPACE.matcher(name).replaceAll("");
    }
}
