package io.github.simonseyock.grouphouseholdhelper.storage;

import com.jayway.jsonpath.JsonPath;
import io.github.simonseyock.grouphouseholdhelper.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Desired items API (STO-2) against a real PostgreSQL (Testcontainers), with the Flyway migrations applied. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class DesiredItemsApiIntegrationTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    JdbcClient jdbc;

    @BeforeEach
    void emptyStorage() {
        jdbc.sql("DELETE FROM desired_items").update();
        jdbc.sql("DELETE FROM storage_places").update();
    }

    @Test
    void createdItemsAreListedByName() throws Exception {
        String shelf = createPlace("Shelf");

        createItem("""
                {"name": " Penne ", "details": "  500 g ", "targetAmount": 2, "storagePlaceId": "%s"}
                """.formatted(shelf))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", matchesPattern(".*/desired-items/[0-9a-f-]{36}")))
                .andExpect(jsonPath("$.name").value("Penne"))
                .andExpect(jsonPath("$.details").value("500 g"))
                .andExpect(jsonPath("$.targetAmount").value(2))
                .andExpect(jsonPath("$.storagePlaceId").value(shelf));
        createItem("{\"name\": \"onions\"}").andExpect(status().isCreated());

        mvc.perform(get("/desired-items"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("onions", "Penne")));
    }

    @Test
    void onlyTheNameIsRequired() throws Exception {
        createItem("{\"name\": \"Onions\", \"details\": \" \"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.details").value(nullValue()))
                .andExpect(jsonPath("$.targetAmount").value(nullValue()))
                .andExpect(jsonPath("$.storagePlaceId").value(nullValue()));
    }

    @Test
    void updatesAllFieldsOfAnItem() throws Exception {
        String fridge = createPlace("Fridge");
        String id = idOf(createItem("{\"name\": \"Cream\", \"targetAmount\": 1}"));

        mvc.perform(put("/desired-items/{id}", id).contentType(MediaType.APPLICATION_JSON).content("""
                        {"name": "Soy cream", "details": "unsweetened", "targetAmount": 3, "storagePlaceId": "%s"}
                        """.formatted(fridge)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.name").value("Soy cream"))
                .andExpect(jsonPath("$.details").value("unsweetened"))
                .andExpect(jsonPath("$.targetAmount").value(3))
                .andExpect(jsonPath("$.storagePlaceId").value(fridge));

        // Clearing the optional fields.
        mvc.perform(put("/desired-items/{id}", id).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Soy cream\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.targetAmount").value(nullValue()))
                .andExpect(jsonPath("$.storagePlaceId").value(nullValue()));
    }

    @Test
    void deletesAnItem() throws Exception {
        String id = idOf(createItem("{\"name\": \"Penne\"}"));
        createItem("{\"name\": \"Rice\"}");

        mvc.perform(delete("/desired-items/{id}", id)).andExpect(status().isNoContent());

        mvc.perform(get("/desired-items")).andExpect(jsonPath("$[*].name", contains("Rice")));
    }

    @Test
    void twoItemsCannotHaveTheSameNameIgnoringCase() throws Exception {
        createItem("{\"name\": \"Penne\"}");
        String rice = idOf(createItem("{\"name\": \"Rice\"}"));

        createItem("{\"name\": \"PENNE\"}").andExpect(status().isConflict());
        mvc.perform(put("/desired-items/{id}", rice).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"penne\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void rejectsInvalidItems() throws Exception {
        createItem("{\"name\": \"\\u00a0\"}").andExpect(status().isBadRequest());
        createItem("{\"name\": \"Penne\", \"targetAmount\": 0}").andExpect(status().isBadRequest());
        createItem("{\"name\": \"Penne\", \"targetAmount\": 1.5}").andExpect(status().isBadRequest());
        createItem("{\"name\": \"" + "x".repeat(101) + "\"}").andExpect(status().isBadRequest());

        mvc.perform(get("/desired-items")).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void aPlaceThatDoesNotExistIsRejected() throws Exception {
        createItem("{\"name\": \"Penne\", \"storagePlaceId\": \"%s\"}".formatted(UUID.randomUUID()))
                .andExpect(status().isUnprocessableContent());
    }

    @Test
    void otherDataErrorsAreNotReportedAsAMissingPlace() throws Exception {
        // PostgreSQL rejects a NUL character in a text, and Spring maps that to DataIntegrityViolationException
        // too. It isn't about the place, so it must fail as a server error, not answer 422 "No such storage place".
        assertThatThrownBy(() -> createItem("{\"name\": \"Pen\\u0000ne\"}"))
                .hasCauseInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void unknownItemIsNotFound() throws Exception {
        String unknown = UUID.randomUUID().toString();

        mvc.perform(put("/desired-items/{id}", unknown).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Penne\"}"))
                .andExpect(status().isNotFound());
        mvc.perform(delete("/desired-items/{id}", unknown)).andExpect(status().isNotFound());
    }

    @Test
    void deletingAPlaceLeavesItsItemsWithoutAPlace() throws Exception {
        String shelf = createPlace("Shelf");
        createItem("{\"name\": \"Penne\", \"storagePlaceId\": \"%s\"}".formatted(shelf));

        mvc.perform(delete("/storage-places/{id}", shelf)).andExpect(status().isNoContent());

        mvc.perform(get("/desired-items"))
                .andExpect(jsonPath("$[0].name").value("Penne"))
                .andExpect(jsonPath("$[0].storagePlaceId").value(nullValue()));
    }

    private ResultActions createItem(String json) throws Exception {
        return mvc.perform(post("/desired-items").contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private String createPlace(String name) throws Exception {
        return idOf(mvc.perform(post("/storage-places").contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\": \"" + name + "\"}")));
    }

    private static String idOf(ResultActions created) throws Exception {
        return JsonPath.read(created.andReturn().getResponse().getContentAsString(), "$.id");
    }
}
