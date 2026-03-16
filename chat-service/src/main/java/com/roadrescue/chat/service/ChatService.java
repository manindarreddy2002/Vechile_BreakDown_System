package com.roadrescue.chat.service;

import com.roadrescue.chat.model.ChatMessage;
import com.roadrescue.chat.repository.ChatRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChatService {

    private final ChatRepository chatRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatService(ChatRepository chatRepository, SimpMessagingTemplate messagingTemplate) {
        this.chatRepository = chatRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public ChatMessage sendMessage(ChatMessage message) {
        ChatMessage saved = chatRepository.save(message);
        messagingTemplate.convertAndSend("/topic/chat/" + message.getBookingId(), saved);
        return saved;
    }

    public List<ChatMessage> getMessages(String bookingId) {
        return chatRepository.findByBookingIdOrderByTimestampAsc(bookingId);
    }
}
