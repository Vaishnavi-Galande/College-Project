package com.eatero.repository;

import com.eatero.model.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    @Query("SELECT m FROM MenuItem m WHERE m.restaurant.id = :restId " +
           "AND m.isAvailable = true " +
           "AND (:cat IS NULL OR m.category = :cat) " +
           "AND (:diet IS NULL OR m.dietType = :diet) " +
           "AND (:q IS NULL OR LOWER(m.name) LIKE LOWER(CONCAT('%', :q, '%')))")
    List<MenuItem> filterMenu(@Param("restId") Long restId,
                              @Param("cat")    String cat,
                              @Param("diet")   String diet,
                              @Param("q")      String query);

    @Query("SELECT m FROM MenuItem m WHERE m.isAvailable = true " +
           "AND (:diet IS NULL OR m.dietType = :diet) " +
           "AND LOWER(m.healthTags) LIKE LOWER(CONCAT('%', :tag, '%'))")
    List<MenuItem> findByHealthTag(@Param("tag") String tag, @Param("diet") String diet);
}