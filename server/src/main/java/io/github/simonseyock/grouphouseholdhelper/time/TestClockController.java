package io.github.simonseyock.grouphouseholdhelper.time;

import io.swagger.v3.oas.annotations.Hidden;
import jakarta.validation.Valid;
import jakarta.validation.constraints.PositiveOrZero;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;

/**
 * Moves the server's clock forward in tests, for example past the automatic finish of a shopping
 * trip. Exists only with {@code app.test-clock.enabled}; otherwise the endpoint is a 404. Hidden
 * from the API spec, so the generated client never offers it.
 */
@Hidden
@RestController
@RequestMapping("/test/clock")
@ConditionalOnProperty(name = "app.test-clock.enabled", havingValue = "true")
class TestClockController {

    record AdvanceRequest(@PositiveOrZero long minutes) {
    }

    record ClockResponse(Instant now) {
    }

    private final AdjustableClock clock;

    TestClockController(Clock clock) {
        this.clock = (AdjustableClock) clock;
    }

    @PostMapping("/advance")
    ClockResponse advance(@Valid @RequestBody AdvanceRequest request) {
        clock.advance(Duration.ofMinutes(request.minutes()));
        return new ClockResponse(clock.instant());
    }
}
