package com.fleetos.maintenance;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="maintenance_work_orders")
public class MaintenanceWorkOrder {
 @Id private UUID id;
 @Column(name="vehicle_id",nullable=false) private UUID vehicleId;
 @Column(nullable=false) private String category;
 @Column(nullable=false) private String status;
 private String description;
 @Column(name="opened_at",nullable=false) private Instant openedAt;
 @Column(name="closed_at") private Instant closedAt;
 protected MaintenanceWorkOrder(){}
 public MaintenanceWorkOrder(UUID vehicleId,String category,String description){id=UUID.randomUUID();this.vehicleId=vehicleId;this.category=category;this.description=description;status="OPEN";openedAt=Instant.now();}
 public void close(){if(!"OPEN".equals(status))throw new IllegalStateException("Work order is not open");status="CLOSED";closedAt=Instant.now();}
 public UUID getId(){return id;} public UUID getVehicleId(){return vehicleId;} public String getCategory(){return category;} public String getStatus(){return status;} public String getDescription(){return description;} public Instant getOpenedAt(){return openedAt;} public Instant getClosedAt(){return closedAt;}
}
