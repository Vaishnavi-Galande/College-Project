package com.eatero.dto;

import java.util.List;

public record OrderRequest(
        Long userId,
        Long restaurantId,
        List<OrderItemRequest> items,
        String deliveryAddress,
        String paymentMethod,
        String upiTransactionId
) {}