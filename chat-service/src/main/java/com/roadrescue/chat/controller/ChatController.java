package com.roadrescue.chat.controller;

import com.roadrescue.chat.model.ChatMessage;
import com.roadrescue.chat.service.ChatService;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @MessageMapping("/chat.send")
    public void sendMessageWs(@Payload ChatMessage message) {
        chatService.sendMessage(message);
    }

    @PostMapping("/api/chat/send")
    public ChatMessage sendMessageHttp(@RequestBody ChatMessage message) {
        return chatService.sendMessage(message);
    }

    @GetMapping("/api/chat/{bookingId}")
    public List<ChatMessage> getMessages(@PathVariable String bookingId) {
        return chatService.getMessages(bookingId);
    }
}
