package io.github.simonseyock.grouphouseholdhelper.storage;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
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

import java.util.List;
import java.util.UUID;
import java.util.function.Supplier;

/** Anyone can create, rename and delete storage places (STO-1). */
@RestController
@RequestMapping("/storage-places")
@Tag(name = "storage")
class StoragePlaceController {

    private final StoragePlaceRepository places;

    StoragePlaceController(StoragePlaceRepository places) {
        this.places = places;
    }

    @GetMapping
    @Operation(operationId = "listStoragePlaces", summary = "All storage places, sorted by name")
    List<StoragePlace> list() {
        return places.findAll();
    }

    @PostMapping
    @Operation(operationId = "createStoragePlace")
    @ApiResponse(responseCode = "201", description = "Created")
    @ApiResponse(responseCode = "409", description = "Another place already has this name, ignoring case",
            content = @Content)
    ResponseEntity<StoragePlace> create(@Valid @RequestBody StoragePlaceRequest request) {
        StoragePlace place = nameMustBeFree(() -> places.create(request.trimmedName()));
        var location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(place.id())
                .toUri();
        return ResponseEntity.created(location).body(place);
    }

    @PutMapping("/{id}")
    @Operation(operationId = "renameStoragePlace")
    @ApiResponse(responseCode = "200", description = "Renamed")
    @ApiResponse(responseCode = "404", description = "No such place", content = @Content)
    @ApiResponse(responseCode = "409", description = "Another place already has this name, ignoring case",
            content = @Content)
    ResponseEntity<StoragePlace> rename(@PathVariable UUID id, @Valid @RequestBody StoragePlaceRequest request) {
        return ResponseEntity.of(nameMustBeFree(() -> places.rename(id, request.trimmedName())));
    }

    @DeleteMapping("/{id}")
    @Operation(operationId = "deleteStoragePlace")
    @ApiResponse(responseCode = "204", description = "Deleted")
    @ApiResponse(responseCode = "404", description = "No such place", content = @Content)
    ResponseEntity<Void> delete(@PathVariable UUID id) {
        return places.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    private static <T> T nameMustBeFree(Supplier<T> change) {
        try {
            return change.get();
        } catch (DuplicateKeyException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Another place already has this name", e);
        }
    }
}
