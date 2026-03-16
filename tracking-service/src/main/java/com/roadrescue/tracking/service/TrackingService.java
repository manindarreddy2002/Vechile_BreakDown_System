package com.roadrescue.tracking.service;

import com.roadrescue.tracking.model.LocationUpdate;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
public class TrackingService {

    private final SimpMessagingTemplate messagingTemplate;
    private final RedisTemplate<String, Object> redisTemplate;

    public TrackingService(SimpMessagingTemplate messagingTemplate, RedisTemplate<String, Object> redisTemplate) {
        this.messagingTemplate = messagingTemplate;
        this.redisTemplate = redisTemplate;
    }

    public void updateLocation(LocationUpdate update) {
        String key = "location:" + update.getMechanicId();
        redisTemplate.opsForValue().set(key, update, 30, TimeUnit.MINUTES);
        messagingTemplate.convertAndSend("/topic/tracking/" + update.getBookingId(), update);
    }

    public LocationUpdate getLocation(String mechanicId) {
        return (LocationUpdate) redisTemplate.opsForValue().get("location:" + mechanicId);
    }
}
