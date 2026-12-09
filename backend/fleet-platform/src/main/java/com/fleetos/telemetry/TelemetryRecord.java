package com.fleetos.telemetry;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="telemetry_events")
public class TelemetryRecord {
 @Id @Column(name="event_id") private UUID eventId;
 @Column(name="vehicle_id",nullable=false) private UUID vehicleId;
 @Column(name="observed_at",nullable=false) private Instant observedAt;
 private double latitude,longitude;
 @Column(name="battery_percentage") private double batteryPercentage;
 @Column(name="speed_kph") private double speedKph;
 protected TelemetryRecord(){}
 public TelemetryRecord(UUID id,UUID vehicle,Instant at,double lat,double lon,double battery,double speed){
  eventId=id;vehicleId=vehicle;observedAt=at;latitude=lat;longitude=lon;batteryPercentage=battery;speedKph=speed;
 }
}
