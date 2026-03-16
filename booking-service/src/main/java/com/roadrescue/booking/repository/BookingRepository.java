package com.roadrescue.booking.repository;

import com.roadrescue.booking.model.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BookingRepository extends MongoRepository<Booking, String> {
    List<Booking> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Booking> findByMechanicIdOrderByCreatedAtDesc(String mechanicId);
    List<Booking> findByStatusOrderByCreatedAtDesc(Booking.BookingStatus status);
    List<Booking> findByMechanicIdAndStatus(String mechanicId, Booking.BookingStatus status);
    List<Booking> findByUserIdAndStatus(String userId, Booking.BookingStatus status);
}
