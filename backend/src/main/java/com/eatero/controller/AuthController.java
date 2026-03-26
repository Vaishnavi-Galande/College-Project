package com.eatero.controller;

import com.eatero.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@Valid @RequestBody SignupRequest req) {
        try {
            String token = authService.signup(req.name(), req.email(), req.password(), req.phoneNumber());
            return ResponseEntity.ok(Map.of(
                "token",   token,
                "message", "Account created successfully",
                "name",    req.name(),
                "email",   req.email()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        try {
            Map<String, Object> result = authService.login(req.email(), req.password());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage()));
        }
    }

    record SignupRequest(String name, String email, String password, String phoneNumber) {}
    record LoginRequest(String email, String password) {}
}