package com.eatero.dto;

public record OrderItemRequest(
        Long menuItemId,
        Integer quantity
) {}