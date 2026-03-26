package com.eatero.service;

import com.eatero.model.Restaurant;
import com.eatero.repository.RestaurantRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class RestaurantService {

    private final RestaurantRepository restRepo;

    public RestaurantService(RestaurantRepository restRepo) {
        this.restRepo = restRepo;
    }

    public List<Restaurant> getAllActive()        { return restRepo.findByIsActiveTrue(); }
    public Optional<Restaurant> findById(Long id) { return restRepo.findById(id); }
    public List<Restaurant> search(String q)      { return restRepo.searchActive(q); }
    public Restaurant save(Restaurant r)          { return restRepo.save(r); }

    public Restaurant update(Long id, Restaurant updated) {
        Restaurant existing = restRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        existing.setName(updated.getName());
        existing.setCuisine(updated.getCuisine());
        existing.setContactEmail(updated.getContactEmail());
        existing.setContactPhone(updated.getContactPhone());
        existing.setAddress(updated.getAddress());
        existing.setImageUrl(updated.getImageUrl());
        existing.setDeliveryTime(updated.getDeliveryTime());
        existing.setIsPureVeg(updated.getIsPureVeg());
        return restRepo.save(existing);
    }
}