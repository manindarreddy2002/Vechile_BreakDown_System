package com.roadrescue.auth.service;

import com.roadrescue.auth.dto.AuthResponse;
import com.roadrescue.auth.dto.LoginRequest;
import com.roadrescue.auth.dto.RegisterRequest;
import com.roadrescue.auth.model.User;
import com.roadrescue.auth.repository.UserRepository;
import com.roadrescue.auth.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        User user = new User();
        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setPhone(req.getPhone());
        user.setRole(User.Role.valueOf(req.getRole().toUpperCase()));

        if (user.getRole() == User.Role.MECHANIC) {
            user.setVehicleSpecialization(req.getVehicleSpecialization());
            user.setSpecializations(req.getSpecializations());
            user.setLatitude(req.getLatitude());
            user.setLongitude(req.getLongitude());
            user.setAddress(req.getAddress());
        }

        User saved = userRepository.save(user);
        String token = jwtUtil.generateToken(saved.getId(), saved.getRole().name());
        return new AuthResponse(token, saved.getId(), saved.getName(), saved.getEmail(),
                saved.getRole().name(), saved.getVehicleSpecialization());
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));
        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }
        if (!user.isActive()) throw new RuntimeException("Account deactivated");
        String token = jwtUtil.generateToken(user.getId(), user.getRole().name());
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(),
                user.getRole().name(), user.getVehicleSpecialization());
    }

    public User getUserById(String id) {
        return userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }

    public List<User> getNearbyMechanics(String vehicleType) {
        if (vehicleType != null && !vehicleType.equalsIgnoreCase("ALL")) {
            return userRepository.findByRoleAndVehicleSpecializationAndAvailableTrue(
                    User.Role.MECHANIC, vehicleType.toUpperCase());
        }
        return userRepository.findByRoleAndAvailableTrue(User.Role.MECHANIC);
    }

    public User updateLocation(String userId, Double lat, Double lng) {
        User user = getUserById(userId);
        user.setLatitude(lat);
        user.setLongitude(lng);
        return userRepository.save(user);
    }

    public User updateAvailability(String userId, boolean available) {
        User user = getUserById(userId);
        user.setAvailable(available);
        return userRepository.save(user);
    }
}
