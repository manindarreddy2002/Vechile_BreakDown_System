package com.roadrescue.auth.controller;

import com.roadrescue.auth.dto.AuthResponse;
import com.roadrescue.auth.dto.LoginRequest;
import com.roadrescue.auth.dto.RegisterRequest;
import com.roadrescue.auth.model.User;
import com.roadrescue.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.ok(authService.register(req));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @GetMapping("/user/{id}")
    public ResponseEntity<User> getUser(@PathVariable String id) {
        return ResponseEntity.ok(authService.getUserById(id));
    }

    @GetMapping("/mechanics")
    public ResponseEntity<List<User>> getNearbyMechanics(@RequestParam(required = false) String vehicleType) {
        return ResponseEntity.ok(authService.getNearbyMechanics(vehicleType));
    }

    @PutMapping("/location/{userId}")
    public ResponseEntity<User> updateLocation(@PathVariable String userId,
            @RequestBody Map<String, Double> location) {
        return ResponseEntity.ok(authService.updateLocation(userId,
                location.get("latitude"), location.get("longitude")));
    }

    @PutMapping("/availability/{userId}")
    public ResponseEntity<User> updateAvailability(@PathVariable String userId,
            @RequestBody Map<String, Boolean> body) {
        return ResponseEntity.ok(authService.updateAvailability(userId, body.get("available")));
    }
}
