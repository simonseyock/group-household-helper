package io.github.simonseyock.grouphouseholdhelper.storage;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.sql.SQLException;
import java.util.List;
import java.util.UUID;
import java.util.function.Supplier;

/** Anyone can add, edit and delete the household's desired items (STO-2). */
@RestController
@RequestMapping("/desired-items")
@Tag(name = "storage")
class DesiredItemController {

    private final DesiredItemRepository items;

    DesiredItemController(DesiredItemRepository items) {
        this.items = items;
    }

    @GetMapping
    @Operation(operationId = "listDesiredItems", summary = "All desired items, sorted by name")
    List<DesiredItem> list() {
        return items.findAll();
    }

    @PostMapping
    @Operation(operationId = "createDesiredItem")
    @ApiResponse(responseCode = "201", description = "Created")
    @ApiResponse(responseCode = "409", description = "Another item already has this name, ignoring case",
            content = @Content)
    @ApiResponse(responseCode = "422", description = "No such storage place", content = @Content)
    ResponseEntity<DesiredItem> create(@Valid @RequestBody DesiredItemRequest request) {
        DesiredItem item = checked(() -> items.create(request));
        var location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(item.id())
                .toUri();
        return ResponseEntity.created(location).body(item);
    }

    @PutMapping("/{id}")
    @Operation(operationId = "updateDesiredItem")
    @ApiResponse(responseCode = "200", description = "Updated")
    @ApiResponse(responseCode = "404", description = "No such item", content = @Content)
    @ApiResponse(responseCode = "409", description = "Another item already has this name, ignoring case",
            content = @Content)
    @ApiResponse(responseCode = "422", description = "No such storage place", content = @Content)
    ResponseEntity<DesiredItem> update(@PathVariable UUID id, @Valid @RequestBody DesiredItemRequest request) {
        return ResponseEntity.of(checked(() -> items.update(id, request)));
    }

    @DeleteMapping("/{id}")
    @Operation(operationId = "deleteDesiredItem")
    @ApiResponse(responseCode = "204", description = "Deleted")
    @ApiResponse(responseCode = "404", description = "No such item", content = @Content)
    ResponseEntity<Void> delete(@PathVariable UUID id) {
        return items.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    private static <T> T checked(Supplier<T> change) {
        try {
            return change.get();
        } catch (DuplicateKeyException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Another item already has this name", e);
        } catch (DataIntegrityViolationException e) {
            // Only a foreign key violation means the place doesn't exist (any more). Spring maps other data
            // errors to this exception too, such as a NUL character in a text: those are not about the place.
            if (isForeignKeyViolation(e)) {
                throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "No such storage place", e);
            }
            throw e;
        }
    }

    /** PostgreSQL's SQLSTATE for a foreign key violation. */
    private static final String FOREIGN_KEY_VIOLATION = "23503";

    private static boolean isForeignKeyViolation(DataIntegrityViolationException e) {
        return e.getMostSpecificCause() instanceof SQLException sql
                && FOREIGN_KEY_VIOLATION.equals(sql.getSQLState());
    }
}
