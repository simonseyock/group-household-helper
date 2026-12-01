package io.github.simonseyock.grouphouseholdhelper.orders;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
class OrderRepository {

    private static final RowMapper<Order> ROW_MAPPER = (rs, rowNum) -> new Order(
            rs.getObject("id", UUID.class),
            rs.getString("item"),
            rs.getInt("amount"),
            OrderStatus.fromValue(rs.getString("status")),
            rs.getObject("created_at", OffsetDateTime.class).toInstant());

    private final JdbcClient jdbc;
    private final Clock clock;

    OrderRepository(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    Order create(String item, int amount) {
        return jdbc.sql("""
                        INSERT INTO orders (id, item, amount, created_at)
                        VALUES (:id, :item, :amount, :createdAt)
                        RETURNING id, item, amount, status, created_at
                        """)
                .param("id", UUID.randomUUID())
                .param("item", item.trim())
                .param("amount", amount)
                .param("createdAt", clock.instant().atOffset(ZoneOffset.UTC))
                .query(ROW_MAPPER)
                .single();
    }

    Optional<Order> findById(UUID id) {
        return jdbc.sql("SELECT id, item, amount, status, created_at FROM orders WHERE id = :id")
                .param("id", id)
                .query(ROW_MAPPER)
                .optional();
    }

    List<Order> findAll(OrderStatus status) {
        if (status == null) {
            return jdbc.sql("SELECT id, item, amount, status, created_at FROM orders ORDER BY created_at")
                    .query(ROW_MAPPER)
                    .list();
        }
        return jdbc.sql("""
                        SELECT id, item, amount, status, created_at FROM orders
                        WHERE status = :status
                        ORDER BY created_at
                        """)
                .param("status", status.value())
                .query(ROW_MAPPER)
                .list();
    }
}
