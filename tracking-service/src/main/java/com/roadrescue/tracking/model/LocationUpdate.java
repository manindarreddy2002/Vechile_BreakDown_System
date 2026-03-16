package com.roadrescue.tracking.model;

public class LocationUpdate {
    private String bookingId;
    private String mechanicId;
    private Double latitude;
    private Double longitude;
    private Double distanceKm;
    private Integer estimatedMinutes;

    public LocationUpdate() {}
    public LocationUpdate(String bookingId, String mechanicId, Double latitude, Double longitude, Double distanceKm, Integer estimatedMinutes) {
        this.bookingId = bookingId;
        this.mechanicId = mechanicId;
        this.latitude = latitude;
        this.longitude = longitude;
        this.distanceKm = distanceKm;
        this.estimatedMinutes = estimatedMinutes;
    }

    public String getBookingId() { return bookingId; }
    public void setBookingId(String bookingId) { this.bookingId = bookingId; }
    public String getMechanicId() { return mechanicId; }
    public void setMechanicId(String mechanicId) { this.mechanicId = mechanicId; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public Double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Double distanceKm) { this.distanceKm = distanceKm; }
    public Integer getEstimatedMinutes() { return estimatedMinutes; }
    public void setEstimatedMinutes(Integer estimatedMinutes) { this.estimatedMinutes = estimatedMinutes; }
}
