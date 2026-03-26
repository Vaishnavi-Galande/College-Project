package com.eatero.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "menu_items")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"}) // ✅ prevents Hibernate proxy serialization error
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    @JsonIgnore  // ✅ prevents infinite recursion & lazy-load serialization error
    private Restaurant restaurant;

    @Column(nullable = false)
    private String name;

    private String description;

    @Column(nullable = false)
    private Double price;

    private String category;

    @Column(name = "diet_type")
    private String dietType;

    @Column(name = "image_url")
    private String imageUrl;

    private Integer calories;

    @Column(name = "protein_g")
    private Integer proteinGrams;

    @Column(name = "is_available")
    private Boolean isAvailable = true;

    @Column(name = "health_tags")
    private String healthTags;

    public MenuItem() {}

    // ✅ Expose restaurantId directly so frontend knows which restaurant this item belongs to
    public Long getRestaurantId() {
        return restaurant != null ? restaurant.getId() : null;
    }

    public Long getId()               { return id; }
    public Restaurant getRestaurant() { return restaurant; }
    public String getName()           { return name; }
    public String getDescription()    { return description; }
    public Double getPrice()          { return price; }
    public String getCategory()       { return category; }
    public String getDietType()       { return dietType; }
    public String getImageUrl()       { return imageUrl; }
    public Integer getCalories()      { return calories; }
    public Integer getProteinGrams()  { return proteinGrams; }
    public Boolean getIsAvailable()   { return isAvailable; }
    public String getHealthTags()     { return healthTags; }

    public void setId(Long id)                       { this.id = id; }
    public void setRestaurant(Restaurant restaurant)  { this.restaurant = restaurant; }
    public void setName(String name)                 { this.name = name; }
    public void setDescription(String description)   { this.description = description; }
    public void setPrice(Double price)               { this.price = price; }
    public void setCategory(String category)         { this.category = category; }
    public void setDietType(String dietType)         { this.dietType = dietType; }
    public void setImageUrl(String imageUrl)         { this.imageUrl = imageUrl; }
    public void setCalories(Integer calories)        { this.calories = calories; }
    public void setProteinGrams(Integer proteinGrams){ this.proteinGrams = proteinGrams; }
    public void setIsAvailable(Boolean isAvailable)  { this.isAvailable = isAvailable; }
    public void setHealthTags(String healthTags)     { this.healthTags = healthTags; }
}