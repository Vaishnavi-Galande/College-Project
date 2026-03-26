package com.eatero.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "orders")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore  // ✅ don't serialize full User object — exposes password hash!
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    @JsonIgnore  // ✅ don't serialize full Restaurant object
    private Restaurant restaurant;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items;

    @Column(name = "total_amount", nullable = false)
    private Double totalAmount;

    @Column(name = "delivery_fee")
    private Double deliveryFee = 40.0;

    @Column(name = "gst_amount")
    private Double gstAmount;

    @Column(name = "delivery_address")
    private String deliveryAddress;

    @Column(name = "payment_method")
    private String paymentMethod;

    @Column(name = "payment_status")
    private String paymentStatus = "PENDING";

    @Column(name = "order_status")
    private String orderStatus = "PLACED";

    @Column(name = "upi_transaction_id")
    private String upiTransactionId;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Order() {}

    // ✅ Expose IDs directly for frontend use
    public Long getUserId() {
        return user != null ? user.getId() : null;
    }

    public Long getRestaurantId() {
        return restaurant != null ? restaurant.getId() : null;
    }

    public Long getId()                  { return id; }
    public User getUser()                { return user; }
    public Restaurant getRestaurant()    { return restaurant; }
    public List<OrderItem> getItems()    { return items; }
    public Double getTotalAmount()       { return totalAmount; }
    public Double getDeliveryFee()       { return deliveryFee; }
    public Double getGstAmount()         { return gstAmount; }
    public String getDeliveryAddress()   { return deliveryAddress; }
    public String getPaymentMethod()     { return paymentMethod; }
    public String getPaymentStatus()     { return paymentStatus; }
    public String getOrderStatus()       { return orderStatus; }
    public String getUpiTransactionId()  { return upiTransactionId; }
    public LocalDateTime getCreatedAt()  { return createdAt; }
    public LocalDateTime getUpdatedAt()  { return updatedAt; }

    public void setId(Long id)                         { this.id = id; }
    public void setUser(User user)                     { this.user = user; }
    public void setRestaurant(Restaurant restaurant)   { this.restaurant = restaurant; }
    public void setItems(List<OrderItem> items)        { this.items = items; }
    public void setTotalAmount(Double totalAmount)     { this.totalAmount = totalAmount; }
    public void setDeliveryFee(Double deliveryFee)     { this.deliveryFee = deliveryFee; }
    public void setGstAmount(Double gstAmount)         { this.gstAmount = gstAmount; }
    public void setDeliveryAddress(String address)     { this.deliveryAddress = address; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
    public void setOrderStatus(String orderStatus)     { this.orderStatus = orderStatus; }
    public void setUpiTransactionId(String upiTxId)    { this.upiTransactionId = upiTxId; }
    public void setCreatedAt(LocalDateTime createdAt)  { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt)  { this.updatedAt = updatedAt; }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.orderStatus == null)   this.orderStatus = "PLACED";
        if (this.paymentStatus == null) this.paymentStatus = "PENDING";
    }

    @PreUpdate
    protected void onUpdate() { this.updatedAt = LocalDateTime.now(); }
}