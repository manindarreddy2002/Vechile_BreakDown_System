package com.roadrescue.notification.service;

import com.roadrescue.notification.model.Notification;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private final MongoTemplate mongoTemplate;
    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(MongoTemplate mongoTemplate, SimpMessagingTemplate messagingTemplate) {
        this.mongoTemplate = mongoTemplate;
        this.messagingTemplate = messagingTemplate;
    }

    public Notification send(String userId, String title, String message, String type, String bookingId) {
        Notification n = new Notification();
        n.setUserId(userId); n.setTitle(title); n.setMessage(message);
        n.setType(type); n.setBookingId(bookingId);
        Notification saved = mongoTemplate.save(n);
        messagingTemplate.convertAndSend("/topic/notifications/" + userId, saved);
        return saved;
    }

    public List<Notification> getUserNotifications(String userId) {
        return mongoTemplate.find(new Query(Criteria.where("userId").is(userId)), Notification.class);
    }

    public void markRead(String id) {
        Notification n = mongoTemplate.findById(id, Notification.class);
        if (n != null) { n.setRead(true); mongoTemplate.save(n); }
    }
}
