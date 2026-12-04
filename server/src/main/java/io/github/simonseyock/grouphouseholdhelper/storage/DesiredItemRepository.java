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
 * Desired items as plain state (ADR 0009). A name another item already has, ignoring case, throws
 * {@link org.springframework.dao.DuplicateKeyException}. A place that doesn't exist throws
 * {@link org.springframework.dao.DataIntegrityViolationException}.
 */
@Repository
class DesiredItemRepository {

    private static final String COLUMNS = "id, name, details, target_amount, storage_place_id";

    private static final RowMapper<DesiredItem> ROW_MAPPER = (rs, rowNum) -> new DesiredItem(
            rs.getObject("id", UUID.class),
            rs.getString("name"),
            rs.getString("details"),
            rs.getObject("target_amount", Integer.class),
            rs.getObject("storage_place_id", UUID.class));

    private final JdbcClient jdbc;
    private final Clock clock;

    DesiredItemRepository(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    DesiredItem create(DesiredItemRequest request) {
        return jdbc.sql("""
                        INSERT INTO desired_items (id, name, details, target_amount, storage_place_id, created_at)
                        VALUES (:id, :name, :details, :targetAmount, :storagePlaceId, :createdAt)
                        RETURNING\s""" + COLUMNS)
                .param("id", UuidV7.next())
                .param("name", request.trimmedName())
                .param("details", request.trimmedDetails())
                .param("targetAmount", request.targetAmount())
                .param("storagePlaceId", request.storagePlaceId())
                .param("createdAt", clock.instant().atOffset(ZoneOffset.UTC))
                .query(ROW_MAPPER)
                .single();
    }

    Optional<DesiredItem> update(UUID id, DesiredItemRequest request) {
        return jdbc.sql("""
                        UPDATE desired_items
                        SET name = :name, details = :details, target_amount = :targetAmount,
                            storage_place_id = :storagePlaceId
                        WHERE id = :id
                        RETURNING\s""" + COLUMNS)
                .param("id", id)
                .param("name", request.trimmedName())
                .param("details", request.trimmedDetails())
                .param("targetAmount", request.targetAmount())
                .param("storagePlaceId", request.storagePlaceId())
                .query(ROW_MAPPER)
                .optional();
    }

    /** Whether an item with this ID existed. */
    boolean delete(UUID id) {
        return jdbc.sql("DELETE FROM desired_items WHERE id = :id").param("id", id).update() > 0;
    }

    /** All items, sorted by name. */
    List<DesiredItem> findAll() {
        return jdbc.sql("SELECT " + COLUMNS + " FROM desired_items ORDER BY lower(name)")
                .query(ROW_MAPPER)
                .list();
    }
}
