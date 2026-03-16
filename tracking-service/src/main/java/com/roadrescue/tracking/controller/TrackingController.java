package com.roadrescue.tracking.controller;

import com.roadrescue.tracking.model.LocationUpdate;
import com.roadrescue.tracking.service.TrackingService;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "*")
public class TrackingController {

    private final TrackingService trackingService;

    public TrackingController(TrackingService trackingService) {
        this.trackingService = trackingService;
    }

    @MessageMapping("/location.update")
    public void updateLocationWs(@Payload LocationUpdate update) {
        trackingService.updateLocation(update);
    }

    @PostMapping("/api/tracking/update")
    public void updateLocationHttp(@RequestBody LocationUpdate update) {
        trackingService.updateLocation(update);
    }

    @GetMapping("/api/tracking/{mechanicId}")
    public LocationUpdate getLocation(@PathVariable String mechanicId) {
        return trackingService.getLocation(mechanicId);
    }
}
