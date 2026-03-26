package com.eatero.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "order_items")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    @JsonIgnore  // ✅ prevents circular reference: Order → OrderItem → Order → ...
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "menu_item_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "restaurant"})
    private MenuItem menuItem;  // ✅ include menuItem details but ignore its restaurant

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "unit_price", nullable = false)
    private Double unitPrice;

    public OrderItem() {}

    public Long getId()           { return id; }
    public Order getOrder()       { return order; }
    public MenuItem getMenuItem() { return menuItem; }
    public Integer getQuantity()  { return quantity; }
    public Double getUnitPrice()  { return unitPrice; }

    public void setId(Long id)             { this.id = id; }
    public void setOrder(Order order)      { this.order = order; }
    public void setMenuItem(MenuItem item) { this.menuItem = item; }
    public void setQuantity(Integer qty)   { this.quantity = qty; }
    public void setUnitPrice(Double price) { this.unitPrice = price; }
}