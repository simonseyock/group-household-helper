package io.github.simonseyock.grouphouseholdhelper.storage;

import io.github.simonseyock.grouphouseholdhelper.ids.UuidV7;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.time.Clock;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Storage places as plain state (ADR 0009). Names come trimmed from {@link StoragePlaceRequest#trimmedName()}. A name that another place already has, ignoring case, makes
 * {@link #create} and {@link #rename} throw {@link org.springframework.dao.DuplicateKeyException}.
 */
@Repository
class StoragePlaceRepository {

    private static final RowMapper<StoragePlace> ROW_MAPPER = (rs, rowNum) -> new StoragePlace(
            rs.getObject("id", UUID.class),
            rs.getString("name"));

    private final JdbcClient jdbc;
    private final Clock clock;

    StoragePlaceRepository(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    StoragePlace create(String name) {
        return jdbc.sql("""
                        INSERT INTO storage_places (id, name, created_at)
                        VALUES (:id, :name, :createdAt)
                        RETURNING id, name
                        """)
                .param("id", UuidV7.next())
                .param("name", name)
                .param("createdAt", clock.instant().atOffset(ZoneOffset.UTC))
                .query(ROW_MAPPER)
                .single();
    }

    Optional<StoragePlace> rename(UUID id, String name) {
        return jdbc.sql("UPDATE storage_places SET name = :name WHERE id = :id RETURNING id, name")
                .param("id", id)
                .param("name", name)
                .query(ROW_MAPPER)
                .optional();
    }

    /** Whether a place with this ID existed. */
    boolean delete(UUID id) {
        return jdbc.sql("DELETE FROM storage_places WHERE id = :id").param("id", id).update() > 0;
    }

    /** All places, sorted by name. */
    List<StoragePlace> findAll() {
        return jdbc.sql("SELECT id, name FROM storage_places ORDER BY lower(name)")
                .query(ROW_MAPPER)
                .list();
    }
}
