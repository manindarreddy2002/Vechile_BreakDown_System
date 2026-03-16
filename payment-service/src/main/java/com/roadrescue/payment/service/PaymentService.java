package com.roadrescue.payment.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.roadrescue.payment.dto.PaymentRequest;
import com.roadrescue.payment.model.Payment;
import com.roadrescue.payment.repository.PaymentRepository;
import org.json.JSONObject;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final RazorpayClient razorpayClient;

    public PaymentService(PaymentRepository paymentRepository, RazorpayClient razorpayClient) {
        this.paymentRepository = paymentRepository;
        this.razorpayClient = razorpayClient;
    }

    public Map<String, Object> createOrder(PaymentRequest req) throws Exception {
        JSONObject options = new JSONObject();
        options.put("amount", (int)(req.getAmount() * 100));
        options.put("currency", "INR");
        options.put("receipt", "booking_" + req.getBookingId());
        Order order = razorpayClient.orders.create(options);
        Payment payment = new Payment();
        payment.setBookingId(req.getBookingId());
        payment.setUserId(req.getUserId());
        payment.setMechanicId(req.getMechanicId());
        payment.setAmount(req.getAmount());
        payment.setRazorpayOrderId(order.get("id"));
        paymentRepository.save(payment);
        return Map.of("orderId", order.get("id").toString(), "amount", req.getAmount(), "currency", "INR", "paymentId", payment.getId());
    }

    public Payment verifyPayment(String bookingId, String razorpayOrderId, String razorpayPaymentId, String razorpaySignature, String keySecret) throws Exception {
        String data = razorpayOrderId + "|" + razorpayPaymentId;
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        String generated = HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        Payment payment = paymentRepository.findByBookingId(bookingId).orElseThrow(() -> new RuntimeException("Payment not found"));
        if (generated.equals(razorpaySignature)) {
            payment.setRazorpayPaymentId(razorpayPaymentId);
            payment.setRazorpaySignature(razorpaySignature);
            payment.setStatus(Payment.PaymentStatus.SUCCESS);
            payment.setPaidAt(LocalDateTime.now());
        } else {
            payment.setStatus(Payment.PaymentStatus.FAILED);
        }
        return paymentRepository.save(payment);
    }

    public List<Payment> getUserPayments(String userId) { return paymentRepository.findByUserIdOrderByCreatedAtDesc(userId); }
    public List<Payment> getMechanicPayments(String mechanicId) { return paymentRepository.findByMechanicIdOrderByCreatedAtDesc(mechanicId); }
    public List<Payment> getAllPayments() { return paymentRepository.findAll(); }
}
