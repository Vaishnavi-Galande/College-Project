package com.eatero.service;

import com.eatero.dto.OrderRequest;
import com.eatero.model.*;
import com.eatero.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class OrderService {

    private final OrderRepository      orderRepo;
    private final UserRepository       userRepo;
    private final RestaurantRepository restRepo;
    private final MenuItemRepository   menuRepo;

    public OrderService(OrderRepository orderRepo,
                        UserRepository userRepo,
                        RestaurantRepository restRepo,
                        MenuItemRepository menuRepo) {
        this.orderRepo = orderRepo;
        this.userRepo  = userRepo;
        this.restRepo  = restRepo;
        this.menuRepo  = menuRepo;
    }

    @Transactional
    public Order placeOrder(OrderRequest req) {
        User user = userRepo.findById(req.userId())
            .orElseThrow(() -> new RuntimeException("User not found"));
        Restaurant rest = restRepo.findById(req.restaurantId())
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));

        Order order = new Order();
        order.setUser(user);
        order.setRestaurant(rest);
        order.setDeliveryAddress(req.deliveryAddress());
        order.setPaymentMethod(req.paymentMethod());
        order.setUpiTransactionId(req.upiTransactionId());
        order.setDeliveryFee(40.0);

        List<OrderItem> items = new ArrayList<>();
        double subtotal = 0;

        for (var itemReq : req.items()) {
            MenuItem menuItem = menuRepo.findById(itemReq.menuItemId())
                .orElseThrow(() -> new RuntimeException("Menu item not found: " + itemReq.menuItemId()));
            double lineTotal = menuItem.getPrice() * itemReq.quantity();
            subtotal += lineTotal;

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setMenuItem(menuItem);
            oi.setQuantity(itemReq.quantity());
            oi.setUnitPrice(menuItem.getPrice());
            items.add(oi);
        }

        double gst   = Math.round(subtotal * 0.05 * 100.0) / 100.0;
        double total = subtotal + gst + 40.0;

        order.setGstAmount(gst);
        order.setTotalAmount(total);
        order.setItems(items);
        order.setPaymentStatus("COD".equalsIgnoreCase(req.paymentMethod()) ? "PENDING" : "PAID");

        return orderRepo.save(order);
    }

    public List<Order> getUserOrders(Long userId) {
        return orderRepo.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Optional<Order> findById(Long id) {
        return orderRepo.findById(id);
    }

    public Order updateStatus(Long id, String status) {
        Order order = orderRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setOrderStatus(status);
        return orderRepo.save(order);
    }
}