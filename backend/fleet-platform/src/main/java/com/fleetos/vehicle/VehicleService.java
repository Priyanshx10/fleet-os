package com.fleetos.vehicle;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@Service
public class VehicleService {
 private final VehicleRepository repo;
 public VehicleService(VehicleRepository repo){this.repo=repo;}
 public List<Vehicle> all(){return repo.findAll();}
 public Vehicle get(UUID id){return repo.findById(id).orElseThrow(()->new IllegalArgumentException("Vehicle not found"));}
 @Transactional public Vehicle create(String number,String vin,String make,String model,String type,double battery){
  if(repo.findByVehicleNumber(number).isPresent()) throw new IllegalArgumentException("Vehicle number already exists");
  return repo.save(new Vehicle(number,vin,make,model,type,battery));
 }
 @Transactional public Vehicle transition(UUID id,VehicleStatus status){Vehicle v=get(id);v.transition(status);return v;}
}
