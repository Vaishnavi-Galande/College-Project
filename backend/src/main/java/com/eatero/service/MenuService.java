package com.eatero.service;

import com.eatero.model.MenuItem;
import com.eatero.model.Restaurant;
import com.eatero.repository.MenuItemRepository;
import com.eatero.repository.RestaurantRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MenuService {

    private final MenuItemRepository menuRepo;
    private final RestaurantRepository restRepo;

    public MenuService(MenuItemRepository menuRepo, RestaurantRepository restRepo) {
        this.menuRepo = menuRepo;
        this.restRepo = restRepo;
    }

    public List<MenuItem> filterMenu(Long restId, String cat, String diet, String q) {
        return menuRepo.filterMenu(restId, cat, diet, q);
    }

    public List<MenuItem> findByHealthTag(String tag, String diet) {
        return menuRepo.findByHealthTag(tag, diet);
    }

    public MenuItem addItem(Long restId, MenuItem item) {
        Restaurant rest = restRepo.findById(restId)
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        item.setRestaurant(rest);
        return menuRepo.save(item);
    }

    public MenuItem updateItem(Long itemId, MenuItem updated) {
        MenuItem existing = menuRepo.findById(itemId)
            .orElseThrow(() -> new RuntimeException("Menu item not found"));
        existing.setName(updated.getName());
        existing.setDescription(updated.getDescription());
        existing.setPrice(updated.getPrice());
        existing.setCategory(updated.getCategory());
        existing.setDietType(updated.getDietType());
        existing.setCalories(updated.getCalories());
        existing.setProteinGrams(updated.getProteinGrams());
        existing.setHealthTags(updated.getHealthTags());
        existing.setIsAvailable(updated.getIsAvailable());
        return menuRepo.save(existing);
    }
}