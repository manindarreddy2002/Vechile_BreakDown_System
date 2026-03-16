package com.roadrescue.payment.controller;

import com.roadrescue.payment.dto.PaymentRequest;
import com.roadrescue.payment.model.Payment;
import com.roadrescue.payment.service.PaymentService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;
    @Value("${razorpay.key-secret}") private String keySecret;

    public PaymentController(PaymentService paymentService) { this.paymentService = paymentService; }

    @PostMapping("/create-order")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody PaymentRequest req) throws Exception {
        return ResponseEntity.ok(paymentService.createOrder(req));
    }

    @PostMapping("/verify")
    public ResponseEntity<Payment> verify(@RequestBody Map<String, String> body) throws Exception {
        return ResponseEntity.ok(paymentService.verifyPayment(body.get("bookingId"), body.get("razorpayOrderId"), body.get("razorpayPaymentId"), body.get("razorpaySignature"), keySecret));
    }

    @GetMapping("/user")
    public ResponseEntity<List<Payment>> getUserPayments(@RequestHeader("X-User-Id") String userId) {
        return ResponseEntity.ok(paymentService.getUserPayments(userId));
    }

    @GetMapping("/mechanic")
    public ResponseEntity<List<Payment>> getMechanicPayments(@RequestHeader("X-User-Id") String mechanicId) {
        return ResponseEntity.ok(paymentService.getMechanicPayments(mechanicId));
    }

    @GetMapping("/all")
    public ResponseEntity<List<Payment>> getAllPayments() { return ResponseEntity.ok(paymentService.getAllPayments()); }
}
