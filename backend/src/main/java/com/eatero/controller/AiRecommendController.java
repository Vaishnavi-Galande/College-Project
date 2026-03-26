package com.eatero.controller;

import com.eatero.model.MenuItem;
import com.eatero.service.MenuService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiRecommendController {

    private final MenuService menuService;

    public AiRecommendController(MenuService menuService) {
        this.menuService = menuService;
    }

    private static final Map<String, List<String>> GOAL_TAGS = Map.of(
        "weight-loss", List.of("low-cal", "low-carb", "high-fibre"),
        "muscle-gain", List.of("high-protein", "lean-protein"),
        "balanced",    List.of("balanced", "whole-grain", "multi-grain"),
        "energy",      List.of("high-energy", "complex-carbs"),
        "immunity",    List.of("immunity", "antioxidant", "vitamin-c"),
        "detox",       List.of("detox", "cleanse", "low-cal")
    );

    @PostMapping("/recommend")
    public ResponseEntity<?> recommend(@RequestBody RecommendRequest req) {
        if (req.goal() == null || req.goal().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Goal is required"));
        }

        List<String> tags = GOAL_TAGS.getOrDefault(req.goal(), List.of("balanced"));
        List<MenuItem> results = new ArrayList<>();
        String diet = "any".equalsIgnoreCase(req.diet()) ? null : req.diet();

        for (String tag : tags) {
            List<MenuItem> found = menuService.findByHealthTag(tag, diet);
            for (MenuItem item : found) {
                if (results.size() >= 6) break;
                if (!results.contains(item)) {
                    if (req.allergies() == null || req.allergies().isBlank() ||
                        !item.getName().toLowerCase().contains(req.allergies().toLowerCase())) {
                        results.add(item);
                    }
                }
            }
            if (results.size() >= 6) break;
        }

        return ResponseEntity.ok(Map.of(
            "goal",        req.goal(),
            "count",       results.size(),
            "recommended", results
        ));
    }

    public record RecommendRequest(String goal, String diet, String allergies) {}
}