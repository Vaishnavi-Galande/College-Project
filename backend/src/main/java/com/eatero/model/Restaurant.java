package com.eatero.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "restaurants")
public class Restaurant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String cuisine;

    @Column(name = "owner_name")
    private String ownerName;

    @Column(name = "contact_email")
    private String contactEmail;

    @Column(name = "contact_phone")
    private String contactPhone;

    private String address;

    @Column(name = "image_url")
    private String imageUrl;

    private Double rating;

    @Column(name = "delivery_time")
    private String deliveryTime;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "is_pure_veg")
    private Boolean isPureVeg = false;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public Restaurant() {}

    public Long getId()             { return id; }
    public String getName()         { return name; }
    public String getCuisine()      { return cuisine; }
    public String getOwnerName()    { return ownerName; }
    public String getContactEmail() { return contactEmail; }
    public String getContactPhone() { return contactPhone; }
    public String getAddress()      { return address; }
    public String getImageUrl()     { return imageUrl; }
    public Double getRating()       { return rating; }
    public String getDeliveryTime() { return deliveryTime; }
    public Boolean getIsActive()    { return isActive; }
    public Boolean getIsPureVeg()   { return isPureVeg; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id)                  { this.id = id; }
    public void setName(String name)            { this.name = name; }
    public void setCuisine(String cuisine)      { this.cuisine = cuisine; }
    public void setOwnerName(String ownerName)  { this.ownerName = ownerName; }
    public void setContactEmail(String email)   { this.contactEmail = email; }
    public void setContactPhone(String phone)   { this.contactPhone = phone; }
    public void setAddress(String address)      { this.address = address; }
    public void setImageUrl(String imageUrl)    { this.imageUrl = imageUrl; }
    public void setRating(Double rating)        { this.rating = rating; }
    public void setDeliveryTime(String time)    { this.deliveryTime = time; }
    public void setIsActive(Boolean isActive)   { this.isActive = isActive; }
    public void setIsPureVeg(Boolean isPureVeg) { this.isPureVeg = isPureVeg; }
    public void setCreatedAt(LocalDateTime t)   { this.createdAt = t; }

    @PrePersist
    protected void onCreate() { this.createdAt = LocalDateTime.now(); }
}