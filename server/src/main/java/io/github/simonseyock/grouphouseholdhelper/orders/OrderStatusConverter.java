package io.github.simonseyock.grouphouseholdhelper.orders;

import org.springframework.core.convert.converter.Converter;
import org.springframework.stereotype.Component;

/** Lets query parameters use the lowercase form, e.g. {@code ?status=open}. */
@Component
class OrderStatusConverter implements Converter<String, OrderStatus> {

    @Override
    public OrderStatus convert(String source) {
        return OrderStatus.fromValue(source);
    }
}
