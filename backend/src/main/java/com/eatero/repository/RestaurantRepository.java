package com.eatero.repository;

import com.eatero.model.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
    List<Restaurant> findByIsActiveTrue();

    @Query("SELECT r FROM Restaurant r WHERE r.isActive = true AND " +
           "(LOWER(r.name) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           " LOWER(r.cuisine) LIKE LOWER(CONCAT('%', :q, '%')))")
    List<Restaurant> searchActive(@Param("q") String query);
}