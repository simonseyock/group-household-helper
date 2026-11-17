package io.github.simonseyock.grouphouseholdhelper.orders;

import com.fasterxml.jackson.annotation.JsonValue;

import java.util.Arrays;
import java.util.Locale;

/** Lifecycle of an order. Serialized in lowercase in JSON, query parameters and the database. */
public enum OrderStatus {
    OPEN,
    FULFILLED;

    @JsonValue
    public String value() {
        return name().toLowerCase(Locale.ROOT);
    }

    public static OrderStatus fromValue(String value) {
        return Arrays.stream(values())
                .filter(status -> status.value().equalsIgnoreCase(value.trim()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unknown order status: " + value));
    }
}
