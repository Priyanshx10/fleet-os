package com.fleetos.mission;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="missions")
public class Mission {
 @Id private UUID id;
 @Column(name="mission_number",nullable=false,unique=true,length=50) private String missionNumber;
 @Column(name="mission_type",nullable=false) private String missionType;
 @Enumerated(EnumType.STRING) @Column(nullable=false) private MissionStatus status;
 private int priority;
 @Column(name="pickup_latitude") private double pickupLatitude;
 @Column(name="pickup_longitude") private double pickupLongitude;
 @Column(name="destination_latitude") private double destinationLatitude;
 @Column(name="destination_longitude") private double destinationLongitude;
 @Column(name="assigned_vehicle_id") private UUID assignedVehicleId;
 @Column(name="requested_at") private Instant requestedAt;
 @Version private long version;
 protected Mission(){}
 public Mission(String number,String type,int priority,double plat,double plon,double dlat,double dlon){
  id=UUID.randomUUID();missionNumber=number;missionType=type;this.priority=priority;
  pickupLatitude=plat;pickupLongitude=plon;destinationLatitude=dlat;destinationLongitude=dlon;
  status=MissionStatus.PENDING;requestedAt=Instant.now();
 }
 public void assign(UUID vehicle){if(status!=MissionStatus.PENDING)throw new IllegalStateException("Mission is not pending");assignedVehicleId=vehicle;status=MissionStatus.ASSIGNED;}
 public void start(){if(status!=MissionStatus.ASSIGNED)throw new IllegalStateException("Mission must be assigned");status=MissionStatus.IN_PROGRESS;}
 public void complete(){if(status!=MissionStatus.IN_PROGRESS)throw new IllegalStateException("Mission is not in progress");status=MissionStatus.COMPLETED;}
 public void cancel(){if(status==MissionStatus.COMPLETED||status==MissionStatus.CANCELLED)throw new IllegalStateException("Mission cannot be cancelled");status=MissionStatus.CANCELLED;}
 public UUID getId(){return id;} public String getMissionNumber(){return missionNumber;} public String getMissionType(){return missionType;}
 public MissionStatus getStatus(){return status;} public int getPriority(){return priority;} public UUID getAssignedVehicleId(){return assignedVehicleId;}
 public double getPickupLatitude(){return pickupLatitude;} public double getPickupLongitude(){return pickupLongitude;}
 public double getDestinationLatitude(){return destinationLatitude;} public double getDestinationLongitude(){return destinationLongitude;}
 public Instant getRequestedAt(){return requestedAt;}
}
