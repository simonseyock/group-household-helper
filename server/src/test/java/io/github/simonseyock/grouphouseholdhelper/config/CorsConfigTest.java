package io.github.simonseyock.grouphouseholdhelper.config;

import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpHeaders;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CorsConfigTest {

    private static final String DEV_ORIGIN = "http://localhost:8081";

    @RestController
    static class PingController {
        @GetMapping("/ping")
        String ping() {
            return "pong";
        }
    }

    @Nested
    @WebMvcTest(controllers = PingController.class)
    @TestPropertySource(properties = "app.cors.allowed-origins=http://example.test, " + DEV_ORIGIN)
    class WithAllowedOrigins {

        @Autowired
        MockMvc mvc;

        @Test
        void answersPreflightFromAllowedOrigin() throws Exception {
            mvc.perform(options("/ping")
                            .header(HttpHeaders.ORIGIN, DEV_ORIGIN)
                            .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                    .andExpect(status().isOk())
                    .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, DEV_ORIGIN));
        }

        @Test
        void addsHeaderToRequestFromAllowedOrigin() throws Exception {
            mvc.perform(get("/ping").header(HttpHeaders.ORIGIN, DEV_ORIGIN))
                    .andExpect(status().isOk())
                    .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, DEV_ORIGIN));
        }

        @Test
        void rejectsOtherOrigin() throws Exception {
            mvc.perform(get("/ping").header(HttpHeaders.ORIGIN, "http://evil.test"))
                    .andExpect(status().isForbidden())
                    .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
        }
    }

    @Nested
    @WebMvcTest(controllers = PingController.class)
    class WithoutAllowedOrigins {

        @Autowired
        MockMvc mvc;

        @Test
        void sendsNoCorsHeaders() throws Exception {
            mvc.perform(get("/ping").header(HttpHeaders.ORIGIN, DEV_ORIGIN))
                    .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
        }
    }
}
