package com.eatero.repository;

import com.eatero.model.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    // ✅ FIX: Spring Data traverses relationships with underscore notation.
    // MenuItem has field `restaurant` (a Restaurant object), not `restaurantId`.
    // So we use `Restaurant_Id` to mean restaurant.id

    // All available items for a restaurant
    List<MenuItem> findByRestaurant_IdAndIsAvailableTrue(Long restaurantId);

    // Filtered by category only
    List<MenuItem> findByRestaurant_IdAndCategoryAndIsAvailableTrue(
            Long restaurantId, String category);

    // Filtered by diet only
    List<MenuItem> findByRestaurant_IdAndDietTypeAndIsAvailableTrue(
            Long restaurantId, String dietType);

    // Filtered by both category and diet
    List<MenuItem> findByRestaurant_IdAndCategoryAndDietTypeAndIsAvailableTrue(
            Long restaurantId, String category, String dietType);

    // Health tag search for AI recommendations
    @Query("SELECT m FROM MenuItem m WHERE m.isAvailable = true " +
           "AND LOWER(m.healthTags) LIKE LOWER(CONCAT('%', :tag, '%')) " +
           "AND (:diet IS NULL OR m.dietType = :diet)")
    List<MenuItem> findByHealthTag(@Param("tag") String tag, @Param("diet") String diet);
}