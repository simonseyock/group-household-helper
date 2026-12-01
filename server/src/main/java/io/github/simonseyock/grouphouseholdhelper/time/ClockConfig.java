package io.github.simonseyock.grouphouseholdhelper.time;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/**
 * The server's one clock. Everything that needs the current time injects this {@link Clock}
 * instead of calling {@code Instant.now()}, so tests can control time.
 *
 * <p>With {@code app.test-clock.enabled} ({@code TEST_CLOCK=true}) it is an {@link AdjustableClock}
 * that {@link TestClockController} can move forward. Off by default: real households always run
 * on the real time.
 */
@Configuration(proxyBeanMethods = false)
public class ClockConfig {

    @Bean
    Clock clock(@Value("${app.test-clock.enabled:false}") boolean testClockEnabled) {
        Clock system = Clock.systemUTC();
        return testClockEnabled ? new AdjustableClock(system) : system;
    }
}
