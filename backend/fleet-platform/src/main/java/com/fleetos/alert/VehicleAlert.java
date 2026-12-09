package com.fleetos.alert;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="vehicle_alerts")
public class VehicleAlert {
 @Id private UUID id;
 @Column(name="vehicle_id",nullable=false) private UUID vehicleId;
 @Column(name="alert_type",nullable=false) private String alertType;
 @Column(nullable=false) private String severity;
 @Column(nullable=false) private String status;
 @Column(nullable=false) private String message;
 @Column(name="created_at",nullable=false) private Instant createdAt;
 @Column(name="acknowledged_at") private Instant acknowledgedAt;
 protected VehicleAlert(){}
 public VehicleAlert(UUID vehicleId,String type,String severity,String message){id=UUID.randomUUID();this.vehicleId=vehicleId;alertType=type;this.severity=severity;this.message=message;status="OPEN";createdAt=Instant.now();}
 public void acknowledge(){if(!"OPEN".equals(status))throw new IllegalStateException("Only open alerts can be acknowledged");status="ACKNOWLEDGED";acknowledgedAt=Instant.now();}
 public UUID getId(){return id;} public UUID getVehicleId(){return vehicleId;} public String getAlertType(){return alertType;} public String getSeverity(){return severity;} public String getStatus(){return status;} public String getMessage(){return message;} public Instant getCreatedAt(){return createdAt;} public Instant getAcknowledgedAt(){return acknowledgedAt;}
}
