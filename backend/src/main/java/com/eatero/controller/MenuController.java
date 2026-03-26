package com.eatero.controller;

import com.eatero.model.MenuItem;
import com.eatero.service.MenuService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping("/api/restaurants/{restId}/menu")
    public ResponseEntity<List<MenuItem>> getMenu(
            @PathVariable Long restId,
            @RequestParam(required = false) String cat,
            @RequestParam(required = false) String diet,
            @RequestParam(required = false) String q) {
        return ResponseEntity.ok(menuService.filterMenu(restId, cat, diet, q));
    }

    @PostMapping("/api/restaurants/{restId}/menu")
    public ResponseEntity<MenuItem> addItem(@PathVariable Long restId,
                                            @RequestBody MenuItem item) {
        return ResponseEntity.ok(menuService.addItem(restId, item));
    }

    @PutMapping("/api/menu/{itemId}")
    public ResponseEntity<?> updateItem(@PathVariable Long itemId,
                                        @RequestBody MenuItem updated) {
        try {
            return ResponseEntity.ok(menuService.updateItem(itemId, updated));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}