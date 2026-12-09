package com.fleetos.maintenance;
import com.fleetos.vehicle.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@Service
public class MaintenanceService {
 private final MaintenanceRepository orders;private final VehicleRepository vehicles;
 public MaintenanceService(MaintenanceRepository o,VehicleRepository v){orders=o;vehicles=v;}
 public List<MaintenanceWorkOrder> all(){return orders.findAll();}
 @Transactional public MaintenanceWorkOrder open(UUID vehicleId,String category,String description){
  Vehicle v=vehicles.findById(vehicleId).orElseThrow(()->new IllegalArgumentException("Vehicle not found"));
  v.transition(VehicleStatus.MAINTENANCE);vehicles.save(v);
  return orders.save(new MaintenanceWorkOrder(vehicleId,category,description));
 }
 @Transactional public MaintenanceWorkOrder close(UUID id){
  MaintenanceWorkOrder o=orders.findById(id).orElseThrow(()->new IllegalArgumentException("Work order not found"));
  Vehicle v=vehicles.findById(o.getVehicleId()).orElseThrow(()->new IllegalArgumentException("Vehicle not found"));
  o.close();v.transition(VehicleStatus.AVAILABLE);vehicles.save(v);return o;
 }
}
