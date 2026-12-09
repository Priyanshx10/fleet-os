package com.fleetos.charging;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="charging_sessions")
public class ChargingSession {
 @Id private UUID id;
 @Column(name="vehicle_id",nullable=false) private UUID vehicleId;
 @Column(nullable=false) private String status;
 @Column(name="started_at",nullable=false) private Instant startedAt;
 @Column(name="ended_at") private Instant endedAt;
 @Column(name="start_battery_percentage") private double startBatteryPercentage;
 @Column(name="end_battery_percentage") private Double endBatteryPercentage;
 @Column(name="energy_delivered_kwh") private Double energyDeliveredKwh;
 protected ChargingSession(){}
 public ChargingSession(UUID vehicleId,double battery){id=UUID.randomUUID();this.vehicleId=vehicleId;startBatteryPercentage=battery;status="ACTIVE";startedAt=Instant.now();}
 public void finish(double battery,double energy){if(!"ACTIVE".equals(status))throw new IllegalStateException("Charging session is not active");if(battery<startBatteryPercentage||battery>100||energy<0)throw new IllegalArgumentException("Invalid charging result");status="COMPLETED";endBatteryPercentage=battery;energyDeliveredKwh=energy;endedAt=Instant.now();}
 public UUID getId(){return id;} public UUID getVehicleId(){return vehicleId;} public String getStatus(){return status;} public Instant getStartedAt(){return startedAt;} public Instant getEndedAt(){return endedAt;} public double getStartBatteryPercentage(){return startBatteryPercentage;} public Double getEndBatteryPercentage(){return endBatteryPercentage;} public Double getEnergyDeliveredKwh(){return energyDeliveredKwh;}
}
