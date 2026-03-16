package com.roadrescue.admin.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final RestTemplate restTemplate;

    @Value("${auth-service.url}") private String authUrl;
    @Value("${booking-service.url}") private String bookingUrl;
    @Value("${payment-service.url}") private String paymentUrl;

    public AdminService(RestTemplate restTemplate) { this.restTemplate = restTemplate; }

    public Object getAllMechanics(String vehicleType) {
        String url = authUrl + "/api/auth/mechanics" + (vehicleType != null ? "?vehicleType=" + vehicleType : "");
        return restTemplate.exchange(url, HttpMethod.GET, null, new ParameterizedTypeReference<List<Object>>() {}).getBody();
    }

    public Object addMechanic(Map<String, Object> data) {
        return restTemplate.postForObject(authUrl + "/api/auth/register", new HttpEntity<>(data), Object.class);
    }

    public void deleteMechanic(String id) { restTemplate.delete(authUrl + "/api/auth/user/" + id); }

    public Object getAllBookings() {
        return restTemplate.exchange(bookingUrl + "/api/bookings/all", HttpMethod.GET, null, new ParameterizedTypeReference<List<Object>>() {}).getBody();
    }

    public Object getAllPayments() {
        return restTemplate.exchange(paymentUrl + "/api/payments/all", HttpMethod.GET, null, new ParameterizedTypeReference<List<Object>>() {}).getBody();
    }

    public Object updateAvailability(String id, boolean available) {
        return restTemplate.exchange(authUrl + "/api/auth/availability/" + id, HttpMethod.PUT,
                new HttpEntity<>(Map.of("available", available)), Object.class).getBody();
    }
}
