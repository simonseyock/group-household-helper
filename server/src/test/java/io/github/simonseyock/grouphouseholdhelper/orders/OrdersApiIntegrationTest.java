package io.github.simonseyock.grouphouseholdhelper.orders;

import io.github.simonseyock.grouphouseholdhelper.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Orders API against a real PostgreSQL (Testcontainers), with the Flyway migrations applied. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class OrdersApiIntegrationTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    JdbcClient jdbc;

    @BeforeEach
    void emptyOrders() {
        jdbc.sql("DELETE FROM orders").update();
    }

    @Test
    void createdOrderIsListedAsOpen() throws Exception {
        mvc.perform(post("/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"item": "  Penne ", "amount": 2}
                                """))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", matchesPattern(".*/orders/[0-9a-f-]{36}")))
                .andExpect(jsonPath("$.item").value("Penne"))
                .andExpect(jsonPath("$.amount").value(2))
                .andExpect(jsonPath("$.status").value("open"));

        mvc.perform(get("/orders").param("status", "open"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].item").value("Penne"))
                .andExpect(jsonPath("$[0].amount").value(2))
                .andExpect(jsonPath("$[0].status").value("open"));
    }

    @Test
    void openFilterLeavesOutFulfilledOrders() throws Exception {
        // There is no API to fulfil an order yet, so insert one directly.
        jdbc.sql("INSERT INTO orders (id, item, amount, status) VALUES (:id, 'Rice', 1, 'fulfilled')")
                .param("id", UUID.randomUUID())
                .update();
        mvc.perform(post("/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"item": "Penne", "amount": 2}
                                """))
                .andExpect(status().isCreated());

        mvc.perform(get("/orders").param("status", "open"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].item").value("Penne"));

        mvc.perform(get("/orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    void rejectsInvalidOrder() throws Exception {
        mvc.perform(post("/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"item": " ", "amount": 0}
                                """))
                .andExpect(status().isBadRequest());

        mvc.perform(get("/orders"))
                .andExpect(jsonPath("$", hasSize(0)));
    }
}
