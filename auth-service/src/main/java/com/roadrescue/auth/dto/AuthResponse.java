package com.roadrescue.auth.dto;

public class AuthResponse {
    private String token;
    private String userId;
    private String name;
    private String email;
    private String role;
    private String vehicleSpecialization;

    public AuthResponse(String token, String userId, String name, String email, String role, String vehicleSpecialization) {
        this.token = token;
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.role = role;
        this.vehicleSpecialization = vehicleSpecialization;
    }

    public String getToken() { return token; }
    public String getUserId() { return userId; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getRole() { return role; }
    public String getVehicleSpecialization() { return vehicleSpecialization; }
}
