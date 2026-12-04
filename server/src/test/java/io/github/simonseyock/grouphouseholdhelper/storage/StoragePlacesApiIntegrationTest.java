package io.github.simonseyock.grouphouseholdhelper.storage;

import com.jayway.jsonpath.JsonPath;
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
import org.springframework.test.web.servlet.ResultActions;

import java.util.UUID;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Storage places API (STO-1) against a real PostgreSQL (Testcontainers), with the Flyway migrations applied. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class StoragePlacesApiIntegrationTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    JdbcClient jdbc;

    @BeforeEach
    void emptyPlaces() {
        jdbc.sql("DELETE FROM desired_items").update();
        jdbc.sql("DELETE FROM storage_places").update();
    }

    @Test
    void createdPlacesAreListedByName() throws Exception {
        create("  Shelf ")
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", matchesPattern(".*/storage-places/[0-9a-f-]{36}")))
                .andExpect(jsonPath("$.name").value("Shelf"));
        create("fridge").andExpect(status().isCreated());

        mvc.perform(get("/storage-places"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("fridge", "Shelf")));
    }

    @Test
    void renamesAPlace() throws Exception {
        String id = idOf(create("Shelf"));

        rename(id, "Pantry")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.name").value("Pantry"));

        mvc.perform(get("/storage-places"))
                .andExpect(jsonPath("$[*].name", contains("Pantry")));
    }

    @Test
    void deletesAPlace() throws Exception {
        String shelf = idOf(create("Shelf"));
        create("Fridge");

        mvc.perform(delete("/storage-places/{id}", shelf)).andExpect(status().isNoContent());

        mvc.perform(get("/storage-places"))
                .andExpect(jsonPath("$[*].name", contains("Fridge")));
    }

    @Test
    void twoPlacesCannotHaveTheSameNameIgnoringCase() throws Exception {
        create("Fridge");
        String shelf = idOf(create("Shelf"));

        create(" fridge").andExpect(status().isConflict());
        rename(shelf, "FRIDGE").andExpect(status().isConflict());

        mvc.perform(get("/storage-places"))
                .andExpect(jsonPath("$[*].name", contains("Fridge", "Shelf")));
    }

    @Test
    void aPlaceCanBeRenamedToADifferentCaseOfItsOwnName() throws Exception {
        String id = idOf(create("fridge"));

        rename(id, "Fridge").andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Fridge"));
    }

    @Test
    void rejectsABlankName() throws Exception {
        create(" ").andExpect(status().isBadRequest());
        String id = idOf(create("Shelf"));
        rename(id, "").andExpect(status().isBadRequest());

        mvc.perform(get("/storage-places")).andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    void unicodeSpacesCountAsBlankAndAreTrimmed() throws Exception {
        create("\u00a0\u2003").andExpect(status().isBadRequest());
        create("\u00a0Shelf\u2003").andExpect(status().isCreated()).andExpect(jsonPath("$.name").value("Shelf"));
    }

    @Test
    void rejectsANameLongerThan100Characters() throws Exception {
        create("x".repeat(101)).andExpect(status().isBadRequest());
        create("x".repeat(100)).andExpect(status().isCreated());
    }

    @Test
    void unknownPlaceIsNotFound() throws Exception {
        String unknown = UUID.randomUUID().toString();

        rename(unknown, "Pantry").andExpect(status().isNotFound());
        mvc.perform(delete("/storage-places/{id}", unknown)).andExpect(status().isNotFound());
    }

    private ResultActions create(String name) throws Exception {
        return mvc.perform(post("/storage-places")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body(name)));
    }

    private ResultActions rename(String id, String name) throws Exception {
        return mvc.perform(put("/storage-places/{id}", id)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body(name)));
    }

    private static String body(String name) {
        return "{\"name\": \"" + name + "\"}";
    }

    private static String idOf(ResultActions created) throws Exception {
        return JsonPath.read(created.andReturn().getResponse().getContentAsString(), "$.id");
    }
}
