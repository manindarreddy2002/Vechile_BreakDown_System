package com.roadrescue.booking.service;

import com.roadrescue.booking.dto.BookingRequest;
import com.roadrescue.booking.model.Booking;
import com.roadrescue.booking.repository.BookingRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;

    public BookingService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    public Booking createBooking(String userId, BookingRequest req) {
        Booking booking = new Booking();
        booking.setUserId(userId);
        booking.setVehicleType(req.getVehicleType().toUpperCase());
        booking.setProblemCategory(req.getProblemCategory().toUpperCase());
        booking.setProblemDescription(req.getProblemDescription());
        booking.setImageUrls(req.getImageUrls());
        booking.setUserLatitude(req.getUserLatitude());
        booking.setUserLongitude(req.getUserLongitude());
        booking.setUserAddress(req.getUserAddress());
        booking.setStatus(Booking.BookingStatus.PENDING);
        return bookingRepository.save(booking);
    }

    public Booking acceptBooking(String bookingId, String mechanicId) {
        Booking booking = getById(bookingId);
        booking.setMechanicId(mechanicId);
        booking.setStatus(Booking.BookingStatus.ACCEPTED);
        booking.setAcceptedAt(LocalDateTime.now());
        return bookingRepository.save(booking);
    }

    public Booking rejectBooking(String bookingId, String mechanicId, String reason) {
        Booking booking = getById(bookingId);
        booking.setStatus(Booking.BookingStatus.REJECTED);
        booking.setCancellationReason(reason);
        return bookingRepository.save(booking);
    }

    public Booking startJob(String bookingId) {
        Booking booking = getById(bookingId);
        booking.setStatus(Booking.BookingStatus.IN_PROGRESS);
        return bookingRepository.save(booking);
    }

    public Booking completeBooking(String bookingId, Double finalCost) {
        Booking booking = getById(bookingId);
        booking.setStatus(Booking.BookingStatus.COMPLETED);
        booking.setFinalCost(finalCost);
        booking.setCompletedAt(LocalDateTime.now());
        return bookingRepository.save(booking);
    }

    public Booking cancelBooking(String bookingId, String reason) {
        Booking booking = getById(bookingId);
        booking.setStatus(Booking.BookingStatus.CANCELLED);
        booking.setCancellationReason(reason);
        return bookingRepository.save(booking);
    }

    public Booking getById(String id) {
        return bookingRepository.findById(id).orElseThrow(() -> new RuntimeException("Booking not found"));
    }

    public List<Booking> getUserBookings(String userId) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Booking> getMechanicBookings(String mechanicId) {
        return bookingRepository.findByMechanicIdOrderByCreatedAtDesc(mechanicId);
    }

    public List<Booking> getPendingBookings() {
        return bookingRepository.findByStatusOrderByCreatedAtDesc(Booking.BookingStatus.PENDING);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Booking updateDistanceAndEta(String bookingId, Double distanceKm, Integer estimatedMinutes) {
        Booking booking = getById(bookingId);
        booking.setDistanceKm(distanceKm);
        booking.setEstimatedMinutes(estimatedMinutes);
        return bookingRepository.save(booking);
    }
}
