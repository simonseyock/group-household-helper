package io.github.simonseyock.grouphouseholdhelper.orders;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/orders")
class OrderController {

    private final OrderRepository orders;

    OrderController(OrderRepository orders) {
        this.orders = orders;
    }

    @PostMapping
    ResponseEntity<Order> create(@Valid @RequestBody CreateOrderRequest request) {
        Order order = orders.create(request.item(), request.amount());
        var location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(order.id())
                .toUri();
        return ResponseEntity.created(location).body(order);
    }

    @GetMapping
    List<Order> list(@RequestParam(required = false) OrderStatus status) {
        return orders.findAll(status);
    }

    @GetMapping("/{id}")
    ResponseEntity<Order> get(@PathVariable UUID id) {
        return ResponseEntity.of(orders.findById(id));
    }
}
