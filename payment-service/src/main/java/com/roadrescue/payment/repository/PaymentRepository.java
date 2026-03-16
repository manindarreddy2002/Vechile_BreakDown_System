package com.roadrescue.payment.repository;

import com.roadrescue.payment.model.Payment;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends MongoRepository<Payment, String> {
    List<Payment> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Payment> findByMechanicIdOrderByCreatedAtDesc(String mechanicId);
    Optional<Payment> findByBookingId(String bookingId);
    List<Payment> findAll();
}
