package com.roadrescue.booking.controller;

import com.roadrescue.booking.dto.BookingRequest;
import com.roadrescue.booking.model.Booking;
import com.roadrescue.booking.service.BookingService;
import com.roadrescue.booking.service.CloudinaryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {

    private final BookingService bookingService;
    private final CloudinaryService cloudinaryService;

    public BookingController(BookingService bookingService, CloudinaryService cloudinaryService) {
        this.bookingService = bookingService;
        this.cloudinaryService = cloudinaryService;
    }

    @PostMapping
    public ResponseEntity<Booking> create(@RequestHeader("X-User-Id") String userId,
            @Valid @RequestBody BookingRequest req) {
        return ResponseEntity.ok(bookingService.createBooking(userId, req));
    }

    @PostMapping("/upload-image")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(Map.of("url", cloudinaryService.uploadImage(file)));
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<Booking> accept(@PathVariable String id, @RequestHeader("X-User-Id") String mechanicId) {
        return ResponseEntity.ok(bookingService.acceptBooking(id, mechanicId));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<Booking> reject(@PathVariable String id,
            @RequestHeader("X-User-Id") String mechanicId, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(bookingService.rejectBooking(id, mechanicId, body.get("reason")));
    }

    @PutMapping("/{id}/start")
    public ResponseEntity<Booking> start(@PathVariable String id) {
        return ResponseEntity.ok(bookingService.startJob(id));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<Booking> complete(@PathVariable String id, @RequestBody Map<String, Double> body) {
        return ResponseEntity.ok(bookingService.completeBooking(id, body.get("finalCost")));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Booking> cancel(@PathVariable String id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, body.get("reason")));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Booking> getById(@PathVariable String id) {
        return ResponseEntity.ok(bookingService.getById(id));
    }

    @GetMapping("/user")
    public ResponseEntity<List<Booking>> getUserBookings(@RequestHeader("X-User-Id") String userId) {
        return ResponseEntity.ok(bookingService.getUserBookings(userId));
    }

    @GetMapping("/mechanic")
    public ResponseEntity<List<Booking>> getMechanicBookings(@RequestHeader("X-User-Id") String mechanicId) {
        return ResponseEntity.ok(bookingService.getMechanicBookings(mechanicId));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Booking>> getPending() {
        return ResponseEntity.ok(bookingService.getPendingBookings());
    }

    @GetMapping("/all")
    public ResponseEntity<List<Booking>> getAll() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @PutMapping("/{id}/eta")
    public ResponseEntity<Booking> updateEta(@PathVariable String id, @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(bookingService.updateDistanceAndEta(id,
                ((Number) body.get("distanceKm")).doubleValue(),
                ((Number) body.get("estimatedMinutes")).intValue()));
    }
}
