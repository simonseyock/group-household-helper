package io.github.simonseyock.grouphouseholdhelper.orders;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record CreateOrderRequest(
        @NotBlank String item,
        @NotNull @Positive Integer amount) {
}
