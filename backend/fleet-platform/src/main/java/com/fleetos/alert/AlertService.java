package com.fleetos.alert;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@Service
public class AlertService {
 private final AlertRepository repo;
 public AlertService(AlertRepository r){repo=r;}
 public List<VehicleAlert> all(){return repo.findAllByOrderByCreatedAtDesc();}
 @Transactional public VehicleAlert raise(UUID vehicleId,String type,String severity,String message){return repo.save(new VehicleAlert(vehicleId,type,severity,message));}
 @Transactional public VehicleAlert acknowledge(UUID id){VehicleAlert a=repo.findById(id).orElseThrow(()->new IllegalArgumentException("Alert not found"));a.acknowledge();return a;}
}
