package io.github.simonseyock.grouphouseholdhelper.storage;

import java.util.regex.Pattern;

/** Names that members type, such as place and item names. */
final class Names {

    /** At least one character that isn't whitespace, Unicode spaces such as U+00A0 included. */
    static final String NOT_BLANK = "(?sU).*\\S.*";

    private static final Pattern EDGE_WHITESPACE = Pattern.compile("^\\s+|\\s+$", Pattern.UNICODE_CHARACTER_CLASS);

    private Names() {
    }

    /** The text without leading and trailing whitespace, Unicode spaces included. */
    static String trim(String text) {
        return EDGE_WHITESPACE.matcher(text).replaceAll("");
    }
}
