package com.roadrescue.admin.controller;

import com.roadrescue.admin.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) { this.adminService = adminService; }

    @GetMapping("/mechanics")
    public ResponseEntity<Object> getMechanics(@RequestParam(required = false) String vehicleType) {
        return ResponseEntity.ok(adminService.getAllMechanics(vehicleType));
    }

    @PostMapping("/mechanics")
    public ResponseEntity<Object> addMechanic(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(adminService.addMechanic(body));
    }

    @DeleteMapping("/mechanics/{id}")
    public ResponseEntity<Void> deleteMechanic(@PathVariable String id) {
        adminService.deleteMechanic(id); return ResponseEntity.noContent().build();
    }

    @GetMapping("/bookings")
    public ResponseEntity<Object> getAllBookings() { return ResponseEntity.ok(adminService.getAllBookings()); }

    @GetMapping("/payments")
    public ResponseEntity<Object> getAllPayments() { return ResponseEntity.ok(adminService.getAllPayments()); }

    @PutMapping("/mechanics/{id}/availability")
    public ResponseEntity<Object> updateAvailability(@PathVariable String id, @RequestBody Map<String, Boolean> body) {
        return ResponseEntity.ok(adminService.updateAvailability(id, body.get("available")));
    }
}
