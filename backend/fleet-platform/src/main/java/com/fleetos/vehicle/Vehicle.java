package com.fleetos.vehicle;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="vehicles")
public class Vehicle {
 @Id private UUID id;
 @Column(name="vehicle_number",nullable=false,unique=true,length=40) private String vehicleNumber;
 @Column(length=40,unique=true) private String vin;
 @Column(length=100) private String manufacturer;
 @Column(length=100) private String model;
 @Column(name="vehicle_type",nullable=false) private String vehicleType;
 @Enumerated(EnumType.STRING) @Column(nullable=false) private VehicleStatus status;
 @Column(name="battery_percentage") private double batteryPercentage;
 @Column(name="latitude") private Double latitude;
 @Column(name="longitude") private Double longitude;
 @Column(name="last_telemetry_at") private Instant lastTelemetryAt;
 @Version private long version;
 protected Vehicle() {}
 public Vehicle(String number,String vin,String manufacturer,String model,String type,double battery) {
  this.id=UUID.randomUUID(); this.vehicleNumber=number; this.vin=vin; this.manufacturer=manufacturer; this.model=model;
  this.vehicleType=type; this.batteryPercentage=battery; this.status=VehicleStatus.AVAILABLE;
 }
 public void transition(VehicleStatus next) {
  boolean allowed=switch(status) {
   case AVAILABLE -> next==VehicleStatus.RESERVED||next==VehicleStatus.CHARGING||next==VehicleStatus.MAINTENANCE||next==VehicleStatus.OFFLINE||next==VehicleStatus.RETIRED;
   case RESERVED -> next==VehicleStatus.ASSIGNED||next==VehicleStatus.AVAILABLE||next==VehicleStatus.OFFLINE;
   case ASSIGNED -> next==VehicleStatus.ON_MISSION||next==VehicleStatus.AVAILABLE||next==VehicleStatus.OFFLINE;
   case ON_MISSION -> next==VehicleStatus.AVAILABLE||next==VehicleStatus.CHARGING||next==VehicleStatus.MAINTENANCE||next==VehicleStatus.OFFLINE;
   case CHARGING -> next==VehicleStatus.AVAILABLE||next==VehicleStatus.MAINTENANCE||next==VehicleStatus.OFFLINE;
   case MAINTENANCE -> next==VehicleStatus.AVAILABLE||next==VehicleStatus.OFFLINE;
   case OFFLINE -> next==VehicleStatus.AVAILABLE||next==VehicleStatus.MAINTENANCE||next==VehicleStatus.RETIRED;
   case RETIRED -> false;
  };
  if(!allowed) throw new IllegalStateException("Invalid vehicle transition: "+status+" -> "+next);
  status=next;
 }
 public void applyTelemetry(double lat,double lon,double battery,Instant at) {
  if(battery<0||battery>100||lat < -90||lat>90||lon < -180||lon>180) throw new IllegalArgumentException("Telemetry values out of range");
  if(lastTelemetryAt==null||at.isAfter(lastTelemetryAt)){ latitude=lat; longitude=lon; batteryPercentage=battery; lastTelemetryAt=at; }
 }
 public void updateBattery(double battery){if(battery<0||battery>100)throw new IllegalArgumentException("Battery percentage out of range");batteryPercentage=battery;}
 public UUID getId(){return id;} public String getVehicleNumber(){return vehicleNumber;} public String getVin(){return vin;}
 public String getManufacturer(){return manufacturer;} public String getModel(){return model;} public String getVehicleType(){return vehicleType;}
 public VehicleStatus getStatus(){return status;} public double getBatteryPercentage(){return batteryPercentage;}
 public Double getLatitude(){return latitude;} public Double getLongitude(){return longitude;} public Instant getLastTelemetryAt(){return lastTelemetryAt;}
}
