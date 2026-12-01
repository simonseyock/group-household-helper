package io.github.simonseyock.grouphouseholdhelper.time;

import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class TestClockControllerTest {

    @Nested
    @WebMvcTest(controllers = TestClockController.class)
    @Import(ClockConfig.class)
    @TestPropertySource(properties = "app.test-clock.enabled=true")
    class Enabled {

        @Autowired
        MockMvc mvc;

        @Autowired
        Clock clock;

        @Test
        void movesTheServersClockForward() throws Exception {
            Instant before = clock.instant();

            mvc.perform(post("/test/clock/advance")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"minutes\": 30}"))
                    .andExpect(status().isOk());

            assertThat(Duration.between(before, clock.instant()))
                    .isGreaterThanOrEqualTo(Duration.ofMinutes(30))
                    .isLessThan(Duration.ofMinutes(31));
        }

        @Test
        void rejectsMovingBackwards() throws Exception {
            mvc.perform(post("/test/clock/advance")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"minutes\": -5}"))
                    .andExpect(status().isBadRequest());
        }
    }

    @Nested
    @WebMvcTest(controllers = TestClockController.class)
    @Import(ClockConfig.class)
    class Disabled {

        @Autowired
        MockMvc mvc;

        @Autowired
        Clock clock;

        @Test
        void hasNoEndpoint() throws Exception {
            mvc.perform(post("/test/clock/advance")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"minutes\": 30}"))
                    .andExpect(status().isNotFound());
        }

        @Test
        void runsOnTheRealClock() {
            assertThat(clock).isNotInstanceOf(AdjustableClock.class);
        }
    }
}
