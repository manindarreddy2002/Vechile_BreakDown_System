package com.roadrescue.chat.repository;

import com.roadrescue.chat.model.ChatMessage;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ChatRepository extends MongoRepository<ChatMessage, String> {
    List<ChatMessage> findByBookingIdOrderByTimestampAsc(String bookingId);
}
